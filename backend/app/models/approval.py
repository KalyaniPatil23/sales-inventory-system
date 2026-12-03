
import enum

from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey,
    Enum,
    Text,
)
from sqlalchemy.sql import func

from app.database import Base


class ApprovalStatus(str, enum.Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"


class ApprovalRequest(Base):
    __tablename__ = "approval_requests"

    id = Column(Integer, primary_key=True, index=True)

    order_id = Column(
        Integer,
        ForeignKey("sales_orders.id"),
        nullable=False,
        unique=True,
    )

    requested_by = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
    )

    decided_by = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
    )

    status = Column(
        Enum(ApprovalStatus),
        default=ApprovalStatus.PENDING,
        nullable=False,
    )

    decision_note = Column(Text, nullable=True)

    requested_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=False,
    )

    decided_at = Column(
        DateTime,
        nullable=True,
    )
