
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.models.sales_order import OrderStatus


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
    product_id: int = Field(..., gt=0)
    quantity: int = Field(..., gt=0)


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

    model_config = ConfigDict(from_attributes=True)


# --------------------------------
# Customer information in an order
# --------------------------------
class OrderCustomerResponse(BaseModel):
    id: int
    name: str
    email: str | None = None

    model_config = ConfigDict(from_attributes=True)


# --------------------------------
# Create sales order
# --------------------------------
class SalesOrderCreate(BaseModel):
    customer_id: int = Field(..., gt=0)

    items: list[OrderItemCreate] = Field(
        ...,
        min_length=1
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

    model_config = ConfigDict(from_attributes=True)


# --------------------------------
# Sales order list response
# --------------------------------
class SalesOrderListResponse(BaseModel):
    total: int
    skip: int
    limit: int
    items: list[SalesOrderResponse]
