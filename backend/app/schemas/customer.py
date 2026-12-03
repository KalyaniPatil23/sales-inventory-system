
import re
from datetime import datetime

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    field_validator,
)


# --------------------------------
# Shared normalization helpers
# --------------------------------
def normalize_optional_text(value):
    if value is None:
        return None

    if isinstance(value, str):
        value = value.strip()
        return value or None

    return value


def normalize_email(value):
    value = normalize_optional_text(value)

    if isinstance(value, str) and len(value) > 150:
        raise ValueError("Email cannot exceed 150 characters.")

    return value


def validate_phone(value):
    value = normalize_optional_text(value)

    if value is None:
        return None

    if not isinstance(value, str):
        raise ValueError("Phone number must be a string.")

    if len(value) > 20:
        raise ValueError("Phone number cannot exceed 20 characters.")

    # Allow international prefix, digits and common separators
    if not re.fullmatch(r"\+?[0-9][0-9\s().-]*", value):
        raise ValueError("Enter a valid phone number.")

    digit_count = sum(character.isdigit() for character in value)

    if not 7 <= digit_count <= 15:
        raise ValueError(
            "Phone number must contain between 7 and 15 digits."
        )

    return value


# --------------------------------
# Common Optional Customer Fields
# --------------------------------
class CustomerOptionalFields(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True
    )

    email: EmailStr | None = None

    phone: str | None = Field(
        default=None,
        max_length=20
    )

    address: str | None = Field(
        default=None,
        max_length=500,
        description="Customer address (maximum 500 characters)"
    )

    @field_validator("email", mode="before")
    @classmethod
    def validate_email(cls, value):
        return normalize_email(value)

    @field_validator("phone", mode="before")
    @classmethod
    def validate_phone_number(cls, value):
        return validate_phone(value)

    @field_validator("address", mode="before")
    @classmethod
    def validate_address(cls, value):
        return normalize_optional_text(value)


# --------------------------------
# Common Customer Schema
# --------------------------------
class CustomerBase(CustomerOptionalFields):

    name: str = Field(
        ...,
        min_length=2,
        max_length=150,
        description="Customer name (2–150 characters)"
    )


# --------------------------------
# Create Customer
# --------------------------------
class CustomerCreate(CustomerBase):
    pass


# --------------------------------
# Update Customer
# Supports partial updates
# --------------------------------
class CustomerUpdate(CustomerOptionalFields):

    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    @field_validator("name", mode="before")
    @classmethod
    def validate_name(cls, value):
        if value is None:
            raise ValueError("Customer name cannot be null.")

        return value


# --------------------------------
# Customer Response
# --------------------------------
class CustomerResponse(CustomerBase):

    id: int

    created_at: datetime | None = None

    model_config = ConfigDict(
        from_attributes=True,
        str_strip_whitespace=True
    )


# --------------------------------
# Customer List Response
# --------------------------------
class CustomerListResponse(BaseModel):

    total: int = Field(ge=0)

    skip: int = Field(ge=0)

    limit: int = Field(ge=1, le=100)

    items: list[CustomerResponse]
