
from datetime import datetime
from decimal import Decimal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


# --------------------------------
# Shared string validation
# --------------------------------
def normalize_description(value):
    if value is None:
        return None

    if isinstance(value, str):
        value = value.strip()
        return value or None

    return value


def reject_null(value):
    if value is None:
        raise ValueError("This field cannot be null.")

    return value


# --------------------------------
# Common Product Schema
# --------------------------------
class ProductBase(BaseModel):
    model_config = ConfigDict(
        str_strip_whitespace=True
    )

    name: str = Field(
        ...,
        min_length=2,
        max_length=150,
        description="Product name (2–150 characters)"
    )

    sku: str = Field(
        ...,
        min_length=2,
        max_length=50,
        description="Unique product SKU (2–50 characters)"
    )

    description: str | None = Field(
        default=None,
        description="Optional product description"
    )

    price: Decimal = Field(
        ...,
        gt=0,
        max_digits=10,
        decimal_places=2,
        description="Product price must be positive with at most 2 decimal places"
    )

    is_active: bool = True

    @field_validator("description", mode="before")
    @classmethod
    def validate_description(cls, value):
        return normalize_description(value)


# --------------------------------
# Create Product
# --------------------------------
class ProductCreate(ProductBase):
    pass


# --------------------------------
# Update Product
# Partial update supported
# --------------------------------
class ProductUpdate(BaseModel):
    model_config = ConfigDict(
        str_strip_whitespace=True
    )

    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    sku: str | None = Field(
        default=None,
        min_length=2,
        max_length=50
    )

    description: str | None = None

    price: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=10,
        decimal_places=2
    )

    is_active: bool | None = None

    # Reject null for fields that cannot be null
    @field_validator(
        "name",
        "sku",
        "price",
        "is_active",
        mode="before"
    )
    @classmethod
    def validate_non_nullable_fields(cls, value):
        return reject_null(value)

    @field_validator("description", mode="before")
    @classmethod
    def validate_description(cls, value):
        return normalize_description(value)


# --------------------------------
# Product Response
# --------------------------------
class ProductResponse(ProductBase):
    id: int

    created_at: datetime | None = None
    updated_at: datetime | None = None

    model_config = ConfigDict(
        from_attributes=True,
        str_strip_whitespace=True
    )


# --------------------------------
# Product List Response
# --------------------------------
class ProductListResponse(BaseModel):
    total: int = Field(ge=0)
    skip: int = Field(ge=0)
    limit: int = Field(ge=1, le=100)

    items: list[ProductResponse]


# --------------------------------
# Product Status Update
# --------------------------------
class ProductStatusUpdate(BaseModel):
    is_active: bool = Field(
        ...,
        description="True to activate, False to deactivate"
    )
