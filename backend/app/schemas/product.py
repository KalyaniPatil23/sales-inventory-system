
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


# Common product fields
class ProductBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    sku: str = Field(..., min_length=2, max_length=50)
    description: str | None = None
    price: Decimal = Field(..., gt=0)
    is_active: bool = True


# Schema used when creating a product
class ProductCreate(ProductBase):
    pass


# Schema used when updating a product
class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    sku: str | None = Field(default=None, min_length=2, max_length=50)
    description: str | None = None
    price: Decimal | None = Field(default=None, gt=0)
    is_active: bool | None = None


# Schema used when returning product details
class ProductResponse(ProductBase):
    id: int
    created_at: datetime | None = None
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


# Response schema for product listing with pagination
class ProductListResponse(BaseModel):
    total: int
    skip: int
    limit: int
    items: list[ProductResponse]


# Schema for activating or deactivating a product
class ProductStatusUpdate(BaseModel):
    is_active: bool
