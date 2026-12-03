
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models.product import Product
from app.models.user import UserRole
from app.core.dependencies import require_roles

from app.schemas.product import (
    ProductCreate,
    ProductUpdate,
    ProductResponse,
    ProductListResponse,
    ProductStatusUpdate,
)


router = APIRouter(
    prefix="/api/v1/products",
    tags=["Products"]
)


# --------------------------------
# 1. Get all products
# ADMIN, MANAGER, SALES
# --------------------------------
@router.get("/", response_model=ProductListResponse)
def get_products(
    search: str | None = None,
    is_active: bool | None = None,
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
    query = db.query(Product)

    if search and search.strip():
        search_term = f"%{search.strip()}%"

        query = query.filter(
            (Product.name.ilike(search_term)) |
            (Product.sku.ilike(search_term))
        )

    if is_active is not None:
        query = query.filter(Product.is_active == is_active)

    total = query.count()

    products = (
        query.order_by(Product.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": products
    }


# --------------------------------
# 2. Get product by ID
# ADMIN, MANAGER, SALES
# --------------------------------
@router.get("/{product_id}", response_model=ProductResponse)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.MANAGER,
            UserRole.SALES
        )
    )
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    return product


# --------------------------------
# 3. Create product
# ADMIN ONLY
# --------------------------------
@router.post(
    "/",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED
)
def create_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(UserRole.ADMIN)
    )
):
    sku = product_data.sku.strip()

    existing_product = db.query(Product).filter(
        func.lower(Product.sku) == sku.lower()
    ).first()

    if existing_product:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Product SKU already exists"
        )

    new_product = Product(
        name=product_data.name.strip(),
        sku=sku,
        description=product_data.description,
        price=product_data.price,
        is_active=product_data.is_active
    )

    try:
        db.add(new_product)
        db.commit()
        db.refresh(new_product)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Could not create product. SKU may already exist."
        )

    return new_product


# --------------------------------
# 4. Update product
# ADMIN ONLY
# --------------------------------
@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    product_data: ProductUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(UserRole.ADMIN)
    )
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    update_data = product_data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields provided for update"
        )

    required_fields = ["name", "sku", "price", "is_active"]

    for field in required_fields:
        if field in update_data and update_data[field] is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"{field} cannot be null"
            )

    if "sku" in update_data:
        update_data["sku"] = update_data["sku"].strip()

        existing_product = db.query(Product).filter(
            func.lower(Product.sku) == update_data["sku"].lower(),
            Product.id != product_id
        ).first()

        if existing_product:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Product SKU already exists"
            )

    if "name" in update_data:
        update_data["name"] = update_data["name"].strip()

    try:
        for field, value in update_data.items():
            setattr(product, field, value)

        db.commit()
        db.refresh(product)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Could not update product. Check for duplicate SKU."
        )

    return product


# --------------------------------
# 5. Activate / Deactivate product
# ADMIN ONLY
# --------------------------------
@router.patch(
    "/{product_id}/status",
    response_model=ProductResponse
)
def update_product_status(
    product_id: int,
    status_data: ProductStatusUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(UserRole.ADMIN)
    )
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    product.is_active = status_data.is_active

    try:
        db.commit()
        db.refresh(product)

    except Exception:
        db.rollback()
        raise

    return product
