
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, aliased

from app.database import get_db

from app.models.user import User, UserRole
from app.models.customer import Customer
from app.models.inventory import Inventory
from app.models.sales_order import SalesOrder, OrderStatus
from app.models.approval import ApprovalRequest, ApprovalStatus

from app.core.dependencies import require_roles
from app.services.notification_service import (
    send_order_decision_notification
)

router = APIRouter(
    prefix="/api/v1/approvals",
    tags=["Order Approvals"]
)


# --------------------------------
# 1. Get all pending approvals
# ADMIN and MANAGER only
# --------------------------------
@router.get("/pending")
def get_pending_approvals(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN, UserRole.MANAGER)
    )
):

    requested_by_user = aliased(User)

    approvals = (
        db.query(
            ApprovalRequest,
            SalesOrder,
            Customer,
            requested_by_user
        )
        .join(
            SalesOrder,
            ApprovalRequest.order_id == SalesOrder.id
        )
        .join(
            Customer,
            SalesOrder.customer_id == Customer.id
        )
        .outerjoin(
            requested_by_user,
            ApprovalRequest.requested_by == requested_by_user.id
        )
        .filter(
            ApprovalRequest.status == ApprovalStatus.PENDING
        )
        .order_by(ApprovalRequest.requested_at.desc())
        .all()
    )

    result = []

    for approval, order, customer, requester in approvals:

        result.append({
            "approval_id": approval.id,
            "order_id": order.id,
            "order_number": order.order_number,
            "customer_name": customer.name,
            "total_amount": order.total_amount,
            "order_status": order.status.value,
            "approval_status": approval.status.value,
            "requested_by": requester.name if requester else None,
            "requested_at": approval.requested_at
        })

    return {
        "total": len(result),
        "items": result
    }


# --------------------------------
# 2. Approve sales order
# ADMIN and MANAGER only
# --------------------------------
@router.put("/{approval_id}/approve")
def approve_sales_order(
    approval_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN, UserRole.MANAGER)
    )
):

    try:
        # Lock approval record
        approval = (
            db.query(ApprovalRequest)
            .filter(ApprovalRequest.id == approval_id)
            .with_for_update()
            .first()
        )

        if not approval:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Approval request not found"
            )

        if approval.status != ApprovalStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This approval request has already been processed"
            )

        # Lock sales order
        order = (
            db.query(SalesOrder)
            .filter(SalesOrder.id == approval.order_id)
            .with_for_update()
            .first()
        )

        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Sales order not found"
            )

        if order.status != OrderStatus.PENDING_APPROVAL:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Sales order is not pending approval"
            )

        # Load order items
        order_items = order.items

        # Lock inventory rows in consistent product order
        product_ids = sorted({
            item.product_id for item in order_items
        })

        inventories = (
            db.query(Inventory)
            .filter(Inventory.product_id.in_(product_ids))
            .order_by(Inventory.product_id)
            .with_for_update()
            .all()
        )

        inventory_map = {
            inventory.product_id: inventory
            for inventory in inventories
        }

        # Validate inventory and release reservation
        for item in order_items:

            inventory = inventory_map.get(item.product_id)

            if not inventory:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Inventory not found for product {item.product_id}"
                )

            if inventory.reserved_quantity < item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Insufficient reserved quantity for product {item.product_id}"
                )

            if inventory.quantity < item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Insufficient physical stock for product {item.product_id}"
                )

        # Deduct physical stock and release reserved stock
        for item in order_items:

            inventory = inventory_map[item.product_id]

            inventory.quantity -= item.quantity
            inventory.reserved_quantity -= item.quantity

        # Update approval
        approval.status = ApprovalStatus.APPROVED
        approval.decided_by = current_user.id
        approval.decided_at = datetime.now(timezone.utc)

        # Update order
        order.status = OrderStatus.CONFIRMED
        order.confirmed_at = datetime.now(timezone.utc)

        db.commit()

        # Send email notification to Sales user
        sales_user = db.query(User).filter(
            User.id == order.user_id
        ).first()

        if sales_user:
            try:
                send_order_decision_notification(
                    recipient_email=sales_user.email,
                    recipient_name=sales_user.name,
                    order_number=order.order_number,
                    order_amount=order.total_amount,
                    decision="APPROVED"
                )
            except Exception as email_error:
                print(
                    f"Approval notification failed for "
                    f"{sales_user.email}: {email_error}"
                )

        return {
            "message": "Sales order approved successfully",            "approval_id": approval.id,
            "order_id": order.id,
            "order_number": order.order_number,
            "status": order.status.value,
            "approval_status": approval.status.value
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise


# --------------------------------
# 3. Reject sales order
# ADMIN and MANAGER only
# --------------------------------
@router.put("/{approval_id}/reject")
def reject_sales_order(
    approval_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN, UserRole.MANAGER)
    )
):

    try:
        # Lock approval record
        approval = (
            db.query(ApprovalRequest)
            .filter(ApprovalRequest.id == approval_id)
            .with_for_update()
            .first()
        )

        if not approval:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Approval request not found"
            )

        if approval.status != ApprovalStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This approval request has already been processed"
            )

        # Lock sales order
        order = (
            db.query(SalesOrder)
            .filter(SalesOrder.id == approval.order_id)
            .with_for_update()
            .first()
        )

        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Sales order not found"
            )

        if order.status != OrderStatus.PENDING_APPROVAL:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Sales order is not pending approval"
            )

        # Load order items
        order_items = order.items

        # Lock inventory rows in consistent product order
        product_ids = sorted({
            item.product_id for item in order_items
        })

        inventories = (
            db.query(Inventory)
            .filter(Inventory.product_id.in_(product_ids))
            .order_by(Inventory.product_id)
            .with_for_update()
            .all()
        )

        inventory_map = {
            inventory.product_id: inventory
            for inventory in inventories
        }

        # Validate reserved stock
        for item in order_items:

            inventory = inventory_map.get(item.product_id)

            if not inventory:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Inventory not found for product {item.product_id}"
                )

            if inventory.reserved_quantity < item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Insufficient reserved quantity for product {item.product_id}"
                )

        # Release reserved stock only
        # Physical quantity remains unchanged
        for item in order_items:

            inventory = inventory_map[item.product_id]

            inventory.reserved_quantity -= item.quantity

        # Update approval
        approval.status = ApprovalStatus.REJECTED
        approval.decided_by = current_user.id
        approval.decided_at = datetime.now(timezone.utc)

        # Update order
        order.status = OrderStatus.REJECTED

        db.commit()

        # Send email notification to Sales user
        sales_user = db.query(User).filter(
            User.id == order.user_id
        ).first()

        if sales_user:
            try:
                send_order_decision_notification(
                    recipient_email=sales_user.email,
                    recipient_name=sales_user.name,
                    order_number=order.order_number,
                    order_amount=order.total_amount,
                    decision="REJECTED"
                )
            except Exception as email_error:
                print(
                    f"Rejection notification failed for "
                    f"{sales_user.email}: {email_error}"
                )

        return {
            "message": "Sales order rejected successfully",            "approval_id": approval.id,
            "order_id": order.id,
            "order_number": order.order_number,
            "status": order.status.value,
            "approval_status": approval.status.value
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise
