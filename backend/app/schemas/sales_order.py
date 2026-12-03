
from datetime import datetime
from decimal import Decimal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
)

from app.models.sales_order import OrderStatus


# MySQL signed INT maximum
MAX_INTEGER = 2147483647


# --------------------------------
# Product information in an order
# --------------------------------
class OrderProductResponse(BaseModel):

    id: int
    name: str
    sku: str

    model_config = ConfigDict(from_attributes=True)


# --------------------------------
# Create order item
# --------------------------------
class OrderItemCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    product_id: int = Field(
        ...,
        gt=0,
        le=MAX_INTEGER,
        strict=True,
        description="Product ID must be a positive integer"
    )

    quantity: int = Field(
        ...,
        gt=0,
        le=MAX_INTEGER,
        strict=True,
        description="Order quantity must be a positive integer"
    )


# --------------------------------
# Order item response
# --------------------------------
class OrderItemResponse(BaseModel):

    id: int
    product_id: int
    quantity: int
    unit_price: Decimal
    subtotal: Decimal

    product: OrderProductResponse

    model_config = ConfigDict(
        from_attributes=True
    )


# --------------------------------
# Customer information in an order
# --------------------------------
class OrderCustomerResponse(BaseModel):

    id: int
    name: str
    email: str | None = None

    model_config = ConfigDict(
        from_attributes=True
    )


# --------------------------------
# Create sales order
# --------------------------------
class SalesOrderCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    customer_id: int = Field(
        ...,
        gt=0,
        le=MAX_INTEGER,
        strict=True,
        description="Customer ID must be a positive integer"
    )

    items: list[OrderItemCreate] = Field(
        ...,
        min_length=1,
        description="An order must contain at least one product"
    )


# --------------------------------
# Sales order response
# --------------------------------
class SalesOrderResponse(BaseModel):

    id: int

    order_number: str

    customer_id: int

    total_amount: Decimal

    status: OrderStatus

    order_date: datetime

    confirmed_at: datetime | None = None

    customer: OrderCustomerResponse

    items: list[OrderItemResponse]

    model_config = ConfigDict(
        from_attributes=True
    )


# --------------------------------
# Sales order list response
# --------------------------------
class SalesOrderListResponse(BaseModel):

    total: int = Field(ge=0)

    skip: int = Field(ge=0)

    limit: int = Field(
        ge=1,
        le=100
    )

    items: list[SalesOrderResponse]
