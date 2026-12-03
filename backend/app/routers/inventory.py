
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models.inventory import Inventory
from app.models.product import Product
from app.models.user import UserRole
from app.core.dependencies import require_roles

from app.schemas.inventory import (
    InventoryCreate,
    InventoryAdjustment,
    ReorderLevelUpdate,
    InventoryResponse,
    InventoryListResponse,
)


router = APIRouter(
    prefix="/api/v1/inventory",
    tags=["Inventory"]
)


# --------------------------------
# Helper: Format inventory response
# --------------------------------
def format_inventory(inventory, product):
    available_quantity = (
        inventory.quantity - inventory.reserved_quantity
    )

    return {
        "id": inventory.id,
        "product_id": inventory.product_id,
        "product_name": product.name,
        "product_sku": product.sku,
        "quantity": inventory.quantity,
        "reserved_quantity": inventory.reserved_quantity,
        "available_quantity": available_quantity,
        "reorder_level": inventory.reorder_level,
        "is_low_stock": available_quantity <= inventory.reorder_level,
        "updated_at": inventory.updated_at,
    }


# --------------------------------
# 1. Get all inventory
# ADMIN, MANAGER, SALES
# --------------------------------
@router.get("/", response_model=InventoryListResponse)
def get_inventory(
    search: str | None = None,
    low_stock: bool | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.MANAGER,
            UserRole.SALES
        )
    )
):
    query = (
        db.query(Inventory, Product)
        .join(Product, Inventory.product_id == Product.id)
    )

    # Search by product name or SKU
    if search and search.strip():
        search_term = f"%{search.strip()}%"

        query = query.filter(
            or_(
                Product.name.ilike(search_term),
                Product.sku.ilike(search_term)
            )
        )

    # Filter low-stock / normal-stock products
    if low_stock is True:
        query = query.filter(
            Inventory.quantity - Inventory.reserved_quantity
            <= Inventory.reorder_level
        )

    elif low_stock is False:
        query = query.filter(
            Inventory.quantity - Inventory.reserved_quantity
            > Inventory.reorder_level
        )

    total = query.count()

    results = (
        query.order_by(Inventory.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    items = [
        format_inventory(inventory, product)
        for inventory, product in results
    ]

    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": items
    }


# --------------------------------
# 2. Get inventory by ID
# ADMIN, MANAGER, SALES
# --------------------------------
@router.get("/{inventory_id}", response_model=InventoryResponse)
def get_inventory_by_id(
    inventory_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.MANAGER,
            UserRole.SALES
        )
    )
):
    result = (
        db.query(Inventory, Product)
        .join(Product, Inventory.product_id == Product.id)
        .filter(Inventory.id == inventory_id)
        .first()
    )

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory record not found"
        )

    inventory, product = result

    return format_inventory(inventory, product)


# --------------------------------
# 3. Initialize inventory
# ADMIN ONLY
# --------------------------------
@router.post(
    "/",
    response_model=InventoryResponse,
    status_code=status.HTTP_201_CREATED
)
def create_inventory(
    inventory_data: InventoryCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(UserRole.ADMIN)
    )
):
    # Check whether product exists
    product = db.query(Product).filter(
        Product.id == inventory_data.product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    # Check whether inventory already exists
    existing_inventory = db.query(Inventory).filter(
        Inventory.product_id == inventory_data.product_id
    ).first()

    if existing_inventory:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Inventory already exists for this product"
        )

    new_inventory = Inventory(
        product_id=inventory_data.product_id,
        quantity=inventory_data.quantity,
        reserved_quantity=0,
        reorder_level=inventory_data.reorder_level
    )

    try:
        db.add(new_inventory)
        db.commit()
        db.refresh(new_inventory)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Could not create inventory. Inventory may already exist."
        )

    return format_inventory(new_inventory, product)


# --------------------------------
# 4. Adjust stock quantity
# ADMIN, MANAGER
# --------------------------------
@router.patch(
    "/{inventory_id}/adjust",
    response_model=InventoryResponse
)
def adjust_inventory(
    inventory_id: int,
    adjustment_data: InventoryAdjustment,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.MANAGER
        )
    )
):
    inventory = db.query(Inventory).filter(
        Inventory.id == inventory_id
    ).first()

    if not inventory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory record not found"
        )

    adjustment = adjustment_data.adjustment

    if adjustment == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Adjustment cannot be zero"
        )

    new_quantity = inventory.quantity + adjustment

    # Prevent negative physical stock
    if new_quantity < 0:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Insufficient stock for this adjustment"
        )

    # Reserved stock cannot be removed
    if new_quantity < inventory.reserved_quantity:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot reduce stock below reserved quantity"
        )

    inventory.quantity = new_quantity

    try:
        db.commit()
        db.refresh(inventory)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid inventory adjustment"
        )

    product = db.query(Product).filter(
        Product.id == inventory.product_id
    ).first()

    return format_inventory(inventory, product)


# --------------------------------
# 5. Update reorder level
# ADMIN, MANAGER
# --------------------------------
@router.patch(
    "/{inventory_id}/reorder-level",
    response_model=InventoryResponse
)
def update_reorder_level(
    inventory_id: int,
    reorder_data: ReorderLevelUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.MANAGER
        )
    )
):
    inventory = db.query(Inventory).filter(
        Inventory.id == inventory_id
    ).first()

    if not inventory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory record not found"
        )

    inventory.reorder_level = reorder_data.reorder_level

    try:
        db.commit()
        db.refresh(inventory)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to update reorder level"
        )

    product = db.query(Product).filter(
        Product.id == inventory.product_id
    ).first()

    return format_inventory(inventory, product)
