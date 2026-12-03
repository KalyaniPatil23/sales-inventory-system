
import enum

from sqlalchemy import (
    Column,
    Integer,
    String,
    Numeric,
    DateTime,
    ForeignKey,
    Enum as SQLAlchemyEnum,
    CheckConstraint,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class OrderStatus(str, enum.Enum):
    PENDING_APPROVAL = "PENDING_APPROVAL"
    CONFIRMED = "CONFIRMED"
    REJECTED = "REJECTED"
    CANCELLED = "CANCELLED"


class SalesOrder(Base):
    __tablename__ = "sales_orders"

    __table_args__ = (
        CheckConstraint(
            "total_amount >= 0",
            name="ck_sales_order_total_nonnegative"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    order_number = Column(
        String(30),
        unique=True,
        nullable=False,
        index=True
    )

    customer_id = Column(
        Integer,
        ForeignKey("customers.id"),
        nullable=False
    )

    # Nullable until authentication is implemented.
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True
    )

    total_amount = Column(
        Numeric(12, 2),
        nullable=False,
        default=0
    )

    status = Column(
        SQLAlchemyEnum(
            OrderStatus,
            name="sales_order_status",
            values_callable=lambda values: [item.value for item in values]
        ),
        nullable=False,
        default=OrderStatus.PENDING_APPROVAL
    )

    order_date = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    confirmed_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    customer = relationship("Customer")

    created_by = relationship("User")

    items = relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan"
    )
