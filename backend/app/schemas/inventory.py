
from datetime import datetime

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


# MySQL signed INT maximum
MAX_INTEGER = 2147483647


# --------------------------------
# Initialize Inventory
# --------------------------------
class InventoryCreate(BaseModel):

    model_config = ConfigDict(extra="forbid")

    product_id: int = Field(
        ...,
        gt=0,
        le=MAX_INTEGER,
        strict=True,
        description="Valid positive product ID"
    )

    quantity: int = Field(
        default=0,
        ge=0,
        le=MAX_INTEGER,
        strict=True,
        description="Initial physical stock quantity"
    )

    reorder_level: int = Field(
        default=0,
        ge=0,
        le=MAX_INTEGER,
        strict=True,
        description="Minimum available stock threshold"
    )


# --------------------------------
# Adjust Stock Quantity
# --------------------------------
class InventoryAdjustment(BaseModel):

    model_config = ConfigDict(extra="forbid")

    adjustment: int = Field(
        ...,
        strict=True,
        ge=-MAX_INTEGER,
        le=MAX_INTEGER,
        description=(
            "Positive value adds stock; "
            "negative value removes stock. "
            "Zero is not allowed."
        ),
        examples=[10, -5]
    )

    @field_validator("adjustment")
    @classmethod
    def validate_adjustment(cls, value):
        if value == 0:
            raise ValueError(
                "Stock adjustment cannot be zero."
            )

        return value


# --------------------------------
# Update Reorder Level
# --------------------------------
class ReorderLevelUpdate(BaseModel):

    model_config = ConfigDict(extra="forbid")

    reorder_level: int = Field(
        ...,
        strict=True,
        ge=0,
        le=MAX_INTEGER,
        description="Reorder level must be zero or greater"
    )


# --------------------------------
# Inventory Response
# --------------------------------
class InventoryResponse(BaseModel):

    id: int
    product_id: int
    product_name: str
    product_sku: str

    quantity: int
    reserved_quantity: int
    available_quantity: int

    reorder_level: int
    is_low_stock: bool

    updated_at: datetime | None = None

    model_config = ConfigDict(
        from_attributes=True
    )


# --------------------------------
# Inventory List Response
# --------------------------------
class InventoryListResponse(BaseModel):

    total: int = Field(ge=0)

    skip: int = Field(ge=0)

    limit: int = Field(
        ge=1,
        le=100
    )

    items: list[InventoryResponse]
