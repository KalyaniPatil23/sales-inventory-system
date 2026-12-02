
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# Common customer fields
class CustomerBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    email: str | None = Field(default=None, max_length=150)
    phone: str | None = Field(default=None, max_length=20)
    address: str | None = None


# Create customer
class CustomerCreate(CustomerBase):
    pass


# Update customer
class CustomerUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    email: str | None = Field(default=None, max_length=150)
    phone: str | None = Field(default=None, max_length=20)
    address: str | None = None


# Customer response
class CustomerResponse(CustomerBase):
    id: int
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


# Customer list response with pagination
class CustomerListResponse(BaseModel):
    total: int
    skip: int
    limit: int
    items: list[CustomerResponse]
