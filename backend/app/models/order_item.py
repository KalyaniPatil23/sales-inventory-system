
from sqlalchemy import (
    Column,
    Integer,
    Numeric,
    ForeignKey,
    CheckConstraint
)
from sqlalchemy.orm import relationship

from app.database import Base


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)

    order_id = Column(
        Integer,
        ForeignKey("sales_orders.id"),
        nullable=False
    )

    product_id = Column(
        Integer,
        ForeignKey("products.id"),
        nullable=False
    )

    quantity = Column(Integer, nullable=False)

    unit_price = Column(Numeric(12, 2), nullable=False)

    subtotal = Column(Numeric(12, 2), nullable=False)

    __table_args__ = (
        CheckConstraint(
            "quantity > 0",
            name="check_order_item_quantity"
        ),
        CheckConstraint(
            "unit_price >= 0",
            name="check_order_item_price"
        ),
        CheckConstraint(
            "subtotal >= 0",
            name="check_order_item_subtotal"
        ),
    )

    # Table relationships
    order = relationship(
        "SalesOrder",
        back_populates="items"
    )

    product = relationship("Product")
