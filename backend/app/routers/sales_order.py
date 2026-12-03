
import os
from datetime import date
from decimal import Decimal
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload, selectinload
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError

from app.database import get_db

from app.models.user import User, UserRole
from app.models.customer import Customer
from app.models.product import Product
from app.models.inventory import Inventory
from app.models.sales_order import SalesOrder, OrderStatus
from app.models.order_item import OrderItem
from app.models.approval import ApprovalRequest, ApprovalStatus

from app.core.dependencies import get_current_user

from app.services.notification_service import (
    send_approval_notification_to_manager
)

from app.schemas.sales_order import (
    SalesOrderCreate,
    SalesOrderResponse,
    SalesOrderListResponse,
)


router = APIRouter(
    prefix="/api/v1/orders",
    tags=["Sales Orders"]
)


# Approval threshold
APPROVAL_THRESHOLD = Decimal(
    os.getenv("ORDER_APPROVAL_THRESHOLD", "10000.00")
)


# --------------------------------
# Helper: Load order relationships
# --------------------------------
def order_query(db: Session):
    return db.query(SalesOrder).options(
        joinedload(SalesOrder.customer),
        selectinload(SalesOrder.items).joinedload(OrderItem.product)
    )


# --------------------------------
# 1. Create sales order
# All authenticated users
# --------------------------------
@router.post(
    "/",
    response_model=SalesOrderResponse,
    status_code=status.HTTP_201_CREATED
)
def create_sales_order(
    order_data: SalesOrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    try:
        # Check customer
        customer = db.query(Customer).filter(
            Customer.id == order_data.customer_id
        ).first()

        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Customer not found"
            )

        if not order_data.items:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Order must contain at least one product"
            )

        # Combine duplicate product quantities
        requested_quantities = {}

        for item in order_data.items:
            requested_quantities[item.product_id] = (
                requested_quantities.get(item.product_id, 0)
                + item.quantity
            )

        product_ids = sorted(requested_quantities.keys())

        # Fetch products
        products = db.query(Product).filter(
            Product.id.in_(product_ids)
        ).all()

        product_map = {
            product.id: product
            for product in products
        }

        missing_products = [
            product_id
            for product_id in product_ids
            if product_id not in product_map
        ]

        if missing_products:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Products not found: {missing_products}"
            )

        # Validate active products
        inactive_products = [
            product.id
            for product in products
            if not product.is_active
        ]

        if inactive_products:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Inactive products cannot be ordered: {inactive_products}"
            )

        # Lock inventory rows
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

        missing_inventory = [
            product_id
            for product_id in product_ids
            if product_id not in inventory_map
        ]

        if missing_inventory:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Inventory not initialized for products: {missing_inventory}"
            )

        # Validate available stock
        for product_id, required_quantity in requested_quantities.items():

            inventory = inventory_map[product_id]

            available_quantity = (
                inventory.quantity - inventory.reserved_quantity
            )

            if available_quantity < required_quantity:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=(
                        f"Insufficient stock for product {product_id}. "
                        f"Available: {available_quantity}, "
                        f"Requested: {required_quantity}"
                    )
                )

        # Calculate order total
        order_total = Decimal("0.00")
        calculated_items = []

        for item in order_data.items:

            product = product_map[item.product_id]

            unit_price = Decimal(str(product.price)).quantize(
                Decimal("0.01")
            )

            subtotal = (unit_price * item.quantity).quantize(
                Decimal("0.01")
            )

            order_total += subtotal

            calculated_items.append({
                "product": product,
                "quantity": item.quantity,
                "unit_price": unit_price,
                "subtotal": subtotal
            })

        order_total = order_total.quantize(Decimal("0.01"))

        # Determine approval requirement
        requires_approval = order_total > APPROVAL_THRESHOLD

        if requires_approval:
            order_status = OrderStatus.PENDING_APPROVAL
        else:
            order_status = OrderStatus.CONFIRMED

        # Generate unique order number
        order_number = (
            f"ORD-{date.today().strftime('%Y%m%d')}-"
            f"{uuid4().hex[:8].upper()}"
        )

        # Create sales order with logged-in user
        new_order = SalesOrder(
            order_number=order_number,
            customer_id=customer.id,
            user_id=current_user.id,
            total_amount=order_total,
            status=order_status,
            confirmed_at=func.now() if not requires_approval else None
        )

        db.add(new_order)
        db.flush()

        # Create order items and update inventory
        for item in calculated_items:

            product = item["product"]
            quantity = item["quantity"]

            order_item = OrderItem(
                order_id=new_order.id,
                product_id=product.id,
                quantity=quantity,
                unit_price=item["unit_price"],
                subtotal=item["subtotal"]
            )

            db.add(order_item)

            inventory = inventory_map[product.id]

            if requires_approval:
                # Reserve stock without reducing physical quantity
                inventory.reserved_quantity += quantity
            else:
                # Auto-confirm and deduct physical stock
                inventory.quantity -= quantity

        # Create approval request
        if requires_approval:

            approval_request = ApprovalRequest(
                order_id=new_order.id,
                requested_by=current_user.id,
                status=ApprovalStatus.PENDING
            )

            db.add(approval_request)

        # Commit transaction
        db.commit()
        db.refresh(new_order)

    except HTTPException:
        db.rollback()
        raise

    except IntegrityError as exc:
        db.rollback()

        print("Database Integrity Error:", exc.orig)

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unable to create order. Please check the order data."
        )

    except Exception:
        db.rollback()
        raise

    # --------------------------------
    # Send email notification
    # Execute only after successful database commit
    # --------------------------------
    if requires_approval:

        managers = db.query(User).filter(
            User.role.in_([
                UserRole.MANAGER,
                UserRole.ADMIN
            ]),
            User.is_active == True
        ).all()

        for manager in managers:

            try:
                send_approval_notification_to_manager(
                    manager_email=manager.email,
                    order_number=new_order.order_number,
                    customer_name=customer.name,
                    order_amount=order_total,
                    requested_by=current_user.name
                )

            except Exception as email_error:
                print(
                    f"Notification failed for {manager.email}: "
                    f"{email_error}"
                )

    return order_query(db).filter(
        SalesOrder.id == new_order.id
    ).first()


# --------------------------------
# 2. Get sales orders
# ADMIN and MANAGER: All orders
# SALES: Own orders only
# --------------------------------
@router.get(
    "/",
    response_model=SalesOrderListResponse
)
def get_sales_orders(
    search: str | None = None,
    order_status: OrderStatus | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = db.query(SalesOrder)

    # Restrict Sales users to their own orders
    if current_user.role == UserRole.SALES:
        query = query.filter(
            SalesOrder.user_id == current_user.id
        )

    # Search by order number or customer name
    if search and search.strip():

        search_term = f"%{search.strip()}%"

        query = query.join(
            Customer,
            SalesOrder.customer_id == Customer.id
        ).filter(
            (SalesOrder.order_number.ilike(search_term)) |
            (Customer.name.ilike(search_term))
        )

    # Filter by order status
    if order_status is not None:
        query = query.filter(
            SalesOrder.status == order_status
        )

    total = query.count()

    orders = (
        query.options(
            joinedload(SalesOrder.customer),
            selectinload(SalesOrder.items).joinedload(OrderItem.product)
        )
        .order_by(SalesOrder.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": orders
    }


# --------------------------------
# 3. Get sales order by ID
# ADMIN and MANAGER: Any order
# SALES: Own orders only
# --------------------------------
@router.get(
    "/{order_id}",
    response_model=SalesOrderResponse
)
def get_sales_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = order_query(db).filter(
        SalesOrder.id == order_id
    )

    # Restrict Sales users to their own orders
    if current_user.role == UserRole.SALES:
        query = query.filter(
            SalesOrder.user_id == current_user.id
        )

    order = query.first()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sales order not found"
        )

    return order
