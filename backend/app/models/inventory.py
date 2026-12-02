
from sqlalchemy import (
    Column,
    Integer,
    DateTime,
    ForeignKey,
    CheckConstraint
)
from sqlalchemy.sql import func
from app.database import Base


class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)

    product_id = Column(
        Integer,
        ForeignKey("products.id"),
        unique=True,
        nullable=False
    )

    quantity = Column(Integer, nullable=False, default=0)

    reserved_quantity = Column(
        Integer,
        nullable=False,
        default=0
    )

    reorder_level = Column(Integer, nullable=False, default=10)

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now()
    )

    __table_args__ = (
        CheckConstraint(
            "quantity >= 0",
            name="check_inventory_quantity"
        ),
        CheckConstraint(
            "reserved_quantity >= 0",
            name="check_reserved_quantity"
        ),
        CheckConstraint(
            "reserved_quantity <= quantity",
            name="check_reserved_not_more_than_quantity"
        ),
        CheckConstraint(
            "reorder_level >= 0",
            name="check_reorder_level"
        )
    )
