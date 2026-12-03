
from app.core.security import hash_password, verify_password

password = "Test@12345"

# Generate password hash
hashed_password = hash_password(password)

print("Original Password:", password)
print("Hashed Password:", hashed_password)

# Verify correct password
print(
    "Correct Password:",
    verify_password(password, hashed_password)
)

# Verify incorrect password
print(
    "Incorrect Password:",
    verify_password("WrongPassword", hashed_password)
)
