
from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload, selectinload
from sqlalchemy import func, case

from app.database import get_db

from app.models.user import User, UserRole
from app.models.product import Product
from app.models.inventory import Inventory
from app.models.customer import Customer
from app.models.sales_order import SalesOrder, OrderStatus
from app.models.order_item import OrderItem
from app.models.approval import ApprovalRequest, ApprovalStatus

from app.core.dependencies import require_roles


router = APIRouter(
    prefix="/api/v1/dashboard",
    tags=["Dashboard"]
)


# --------------------------------
# Helper: Generate last 6 months
# --------------------------------
def get_last_six_months():
    today = date.today()

    months = []

    for offset in range(-5, 1):
        month_index = today.year * 12 + today.month - 1 + offset

        year, month_index = divmod(month_index, 12)

        months.append(date(year, month_index + 1, 1))

    next_month_index = today.year * 12 + today.month

    next_year, next_month_index = divmod(
        next_month_index, 12
    )

    next_month = date(next_year, next_month_index + 1, 1)

    return months, next_month


# --------------------------------
# Helper: Restrict order visibility
# SALES users see their own orders
# ADMIN and MANAGER see all orders
# --------------------------------
def get_order_scope(current_user: User):
    if current_user.role == UserRole.SALES:
        return [
            SalesOrder.user_id == current_user.id
        ]

    return []


# --------------------------------
# 1. Dashboard Summary
# ADMIN, MANAGER, SALES
# --------------------------------
@router.get("/summary")
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.MANAGER,
            UserRole.SALES
        )
    )
):
    order_scope = get_order_scope(current_user)

    # --------------------------------
    # KPI 1: Total Products
    # --------------------------------
    total_products = (
        db.query(func.count(Product.id)).scalar() or 0
    )

    active_products = (
        db.query(func.count(Product.id))
        .filter(Product.is_active.is_(True))
        .scalar() or 0
    )

    # --------------------------------
    # KPI 2: Sales Revenue
    # Confirmed orders only
    # --------------------------------
    revenue = (
        db.query(
            func.coalesce(
                func.sum(SalesOrder.total_amount),
                0
            )
        )
        .filter(
            SalesOrder.status == OrderStatus.CONFIRMED,
            *order_scope
        )
        .scalar()
    )

    sales_revenue = float(revenue or 0)

    # --------------------------------
    # KPI 3: Total Orders
    # All order statuses
    # --------------------------------
    total_orders = (
        db.query(func.count(SalesOrder.id))
        .filter(*order_scope)
        .scalar() or 0
    )

    # --------------------------------
    # KPI 4: Pending Approvals
    # ADMIN/MANAGER: All pending approvals
    # SALES: Own pending orders only
    # --------------------------------
    pending_approvals = (
        db.query(func.count(ApprovalRequest.id))
        .join(
            SalesOrder,
            ApprovalRequest.order_id == SalesOrder.id
        )
        .filter(
            ApprovalRequest.status == ApprovalStatus.PENDING,
            *order_scope
        )
        .scalar() or 0
    )

    # --------------------------------
    # Sales Trend: Last 6 months
    # Confirmed sales revenue and orders
    # --------------------------------
    months, next_month = get_last_six_months()

    start_date = months[0]

    trend_rows = (
        db.query(
            func.year(SalesOrder.order_date).label("year"),
            func.month(SalesOrder.order_date).label("month"),
            func.coalesce(
                func.sum(SalesOrder.total_amount),
                0
            ).label("revenue"),
            func.count(SalesOrder.id).label("orders")
        )
        .filter(
            SalesOrder.status == OrderStatus.CONFIRMED,
            SalesOrder.order_date >= start_date,
            SalesOrder.order_date < next_month,
            *order_scope
        )
        .group_by(
            func.year(SalesOrder.order_date),
            func.month(SalesOrder.order_date)
        )
        .all()
    )

    trend_map = {
        (int(row.year), int(row.month)): row
        for row in trend_rows
    }

    sales_trend = []

    for month_date in months:
        row = trend_map.get(
            (month_date.year, month_date.month)
        )

        sales_trend.append({
            "month": month_date.strftime("%b %Y"),
            "revenue": float(row.revenue or 0) if row else 0,
            "orders": int(row.orders or 0) if row else 0
        })

    # --------------------------------
    # Stock Distribution
    # Based on available stock
    # --------------------------------
    available_stock = (
        Inventory.quantity - Inventory.reserved_quantity
    )

    stock_row = (
        db.query(
            func.count(Inventory.id).label("total"),
            func.sum(
                case(
                    (available_stock <= 0, 1),
                    else_=0
                )
            ).label("out_of_stock"),
            func.sum(
                case(
                    (
                        (available_stock > 0)
                        & (available_stock <= Inventory.reorder_level),
                        1
                    ),
                    else_=0
                )
            ).label("low_stock"),
            func.sum(
                case(
                    (available_stock > Inventory.reorder_level, 1),
                    else_=0
                )
            ).label("healthy_stock")
        )
        .one()
    )

    inventory_records = int(stock_row.total or 0)

    stock_distribution = {
        "healthy_stock": int(stock_row.healthy_stock or 0),
        "low_stock": int(stock_row.low_stock or 0),
        "out_of_stock": int(stock_row.out_of_stock or 0),
        "uninitialized_products": max(
            int(total_products) - inventory_records,
            0
        )
    }

    # --------------------------------
    # Recent Orders
    # ADMIN/MANAGER: All orders
    # SALES: Own orders
    # --------------------------------
    recent_order_records = (
        db.query(SalesOrder)
        .options(
            joinedload(SalesOrder.customer),
            joinedload(SalesOrder.created_by),
            selectinload(SalesOrder.items).joinedload(
                OrderItem.product
            )
        )
        .filter(*order_scope)
        .order_by(
            SalesOrder.order_date.desc(),
            SalesOrder.id.desc()
        )
        .limit(5)
        .all()
    )

    recent_orders = []

    for order in recent_order_records:
        recent_orders.append({
            "id": order.id,
            "order_number": order.order_number,
            "customer_name": (
                order.customer.name if order.customer else None
            ),
            "created_by": (
                order.created_by.name if order.created_by else None
            ),
            "total_amount": float(order.total_amount or 0),
            "status": order.status.value,
            "order_date": (
                order.order_date.isoformat()
                if order.order_date else None
            ),
            "items_count": len(order.items)
        })

    # --------------------------------
    # Top 5 Customers
    # Confirmed sales revenue only
    # --------------------------------
    top_customer_query = (
        db.query(
            Customer.id.label("customer_id"),
            Customer.name.label("customer_name"),
            func.count(SalesOrder.id).label("orders_count"),
            func.coalesce(
                func.sum(SalesOrder.total_amount),
                0
            ).label("revenue")
        )
        .join(
            SalesOrder,
            SalesOrder.customer_id == Customer.id
        )
        .filter(
            SalesOrder.status == OrderStatus.CONFIRMED,
            *order_scope
        )
        .group_by(
            Customer.id,
            Customer.name
        )
        .order_by(
            func.sum(SalesOrder.total_amount).desc()
        )
        .limit(5)
    )

    top_customer_rows = top_customer_query.all()

    top_customers = [
        {
            "customer_id": row.customer_id,
            "customer_name": row.customer_name,
            "orders_count": int(row.orders_count or 0),
            "revenue": float(row.revenue or 0)
        }
        for row in top_customer_rows
    ]

    # --------------------------------
    # Final Dashboard Response
    # --------------------------------
    return {
        "user_role": current_user.role.value,
        "metrics": {
            "total_products": int(total_products),
            "active_products": int(active_products),
            "sales_revenue": sales_revenue,
            "total_orders": int(total_orders),
            "pending_approvals": int(pending_approvals)
        },
        "sales_trend": sales_trend,
        "stock_distribution": stock_distribution,
        "recent_orders": recent_orders,
        "top_customers": top_customers
    }
