
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models.customer import Customer
from app.models.user import UserRole
from app.core.dependencies import require_roles

from app.schemas.customer import (
    CustomerCreate,
    CustomerUpdate,
    CustomerResponse,
    CustomerListResponse,
)


router = APIRouter(
    prefix="/api/v1/customers",
    tags=["Customers"]
)


# --------------------------------
# 1. Get all customers
# ADMIN, MANAGER, SALES
# --------------------------------
@router.get("/", response_model=CustomerListResponse)
def get_customers(
    search: str | None = None,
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
    query = db.query(Customer)

    # Search by name, email or phone
    if search and search.strip():
        search_term = f"%{search.strip()}%"

        query = query.filter(
            or_(
                Customer.name.ilike(search_term),
                Customer.email.ilike(search_term),
                Customer.phone.ilike(search_term)
            )
        )

    total = query.count()

    customers = (
        query.order_by(Customer.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": customers
    }


# --------------------------------
# 2. Get customer by ID
# ADMIN, MANAGER, SALES
# --------------------------------
@router.get("/{customer_id}", response_model=CustomerResponse)
def get_customer(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.MANAGER,
            UserRole.SALES
        )
    )
):
    customer = db.query(Customer).filter(
        Customer.id == customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found"
        )

    return customer


# --------------------------------
# 3. Create customer
# ADMIN, SALES
# --------------------------------
@router.post(
    "/",
    response_model=CustomerResponse,
    status_code=status.HTTP_201_CREATED
)
def create_customer(
    customer_data: CustomerCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.SALES
        )
    )
):
    email = (
        customer_data.email.strip()
        if customer_data.email
        else None
    )

    # Check duplicate email when provided
    if email:
        existing_customer = db.query(Customer).filter(
            func.lower(Customer.email) == email.lower()
        ).first()

        if existing_customer:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Customer email already exists"
            )

    new_customer = Customer(
        name=customer_data.name.strip(),
        email=email,
        phone=customer_data.phone.strip()
        if customer_data.phone else None,
        address=customer_data.address.strip()
        if customer_data.address else None
    )

    try:
        db.add(new_customer)
        db.commit()
        db.refresh(new_customer)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Could not create customer. Check for duplicate values."
        )

    return new_customer


# --------------------------------
# 4. Update customer
# ADMIN, SALES
# --------------------------------
@router.put(
    "/{customer_id}",
    response_model=CustomerResponse
)
def update_customer(
    customer_id: int,
    customer_data: CustomerUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.SALES
        )
    )
):
    customer = db.query(Customer).filter(
        Customer.id == customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found"
        )

    update_data = customer_data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields provided for update"
        )

    if "name" in update_data:
        if update_data["name"] is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Customer name cannot be null"
            )

        update_data["name"] = update_data["name"].strip()

    # Check duplicate email when email is changed
    if "email" in update_data:
        email = update_data["email"]

        if email is not None:
            email = email.strip() or None

        update_data["email"] = email

        if email:
            existing_customer = db.query(Customer).filter(
                func.lower(Customer.email) == email.lower(),
                Customer.id != customer_id
            ).first()

            if existing_customer:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Customer email already exists"
                )

    for field in ["phone", "address"]:
        if field in update_data and update_data[field] is not None:
            update_data[field] = update_data[field].strip() or None

    try:
        for field, value in update_data.items():
            setattr(customer, field, value)

        db.commit()
        db.refresh(customer)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Could not update customer. Check for duplicate values."
        )

    return customer
