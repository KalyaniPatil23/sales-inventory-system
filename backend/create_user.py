
from getpass import getpass

from app.database import SessionLocal
from app.models.user import User, UserRole
from app.core.security import hash_password


def create_user():

    db = SessionLocal()

    try:
        print("\n--- Create Application User ---")

        name = input("Enter name: ").strip()
        email = input("Enter email: ").strip().lower()

        print("\nAvailable Roles:")
        print("1. ADMIN")
        print("2. MANAGER")
        print("3. SALES")

        role_choice = input("Select role (1/2/3): ").strip()

        role_mapping = {
            "1": UserRole.ADMIN,
            "2": UserRole.MANAGER,
            "3": UserRole.SALES
        }

        if role_choice not in role_mapping:
            print("Invalid role selection.")
            return

        existing_user = db.query(User).filter(
            User.email == email
        ).first()

        if existing_user:
            print("User with this email already exists.")
            return

        password = getpass("Enter password: ")
        confirm_password = getpass("Confirm password: ")

        if password != confirm_password:
            print("Passwords do not match.")
            return

        if len(password) < 8:
            print("Password must contain at least 8 characters.")
            return

        new_user = User(
            name=name,
            email=email,
            password_hash=hash_password(password),
            role=role_mapping[role_choice],
            is_active=True
        )

        db.add(new_user)
        db.commit()

        print("\nUser created successfully!")
        print(f"Name: {new_user.name}")
        print(f"Email: {new_user.email}")
        print(f"Role: {new_user.role.value}")

    except Exception as error:
        db.rollback()
        print("Error creating user:", error)

    finally:
        db.close()


if __name__ == "__main__":
    create_user()
