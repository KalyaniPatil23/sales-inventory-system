
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# Initialize inventory for a product
class InventoryCreate(BaseModel):
    product_id: int = Field(..., gt=0)
    quantity: int = Field(default=0, ge=0)
    reorder_level: int = Field(default=0, ge=0)


# Adjust stock quantity
class InventoryAdjustment(BaseModel):
    adjustment: int = Field(
        ...,
        description="Positive value adds stock; negative value removes stock.",
        examples=[10, -5]
    )


# Update reorder level
class ReorderLevelUpdate(BaseModel):
    reorder_level: int = Field(..., ge=0)


# Inventory response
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

    model_config = ConfigDict(from_attributes=True)


# Inventory list response
class InventoryListResponse(BaseModel):
    total: int
    skip: int
    limit: int
    items: list[InventoryResponse]
