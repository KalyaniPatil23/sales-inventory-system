
from app.services.email_service import send_email


recipient = input("Enter recipient Gmail address: ").strip()

subject = "Sales & Inventory System - Email Test"

html_content = """
<html>
<body>
    <h2>Email Configuration Successful!</h2>

    <p>Hello,</p>

    <p>Your Gmail SMTP integration is working successfully.</p>

    <p>Sales & Inventory Management System</p>
</body>
</html>
"""

try:
    send_email(
        recipient_email=recipient,
        subject=subject,
        html_content=html_content
    )

    print("Test email sent successfully!")

except Exception as error:
    print("Email test failed:", error)
