
import os
import smtplib

from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from dotenv import load_dotenv


# Load environment variables
load_dotenv()


SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_EMAIL = os.getenv("SMTP_EMAIL")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")


def send_email(
    recipient_email: str,
    subject: str,
    html_content: str
):
    """
    Send an HTML email using Gmail SMTP.
    """

    if not SMTP_EMAIL or not SMTP_PASSWORD:
        raise ValueError("SMTP email configuration is missing.")

    message = MIMEMultipart("alternative")

    message["From"] = SMTP_EMAIL
    message["To"] = recipient_email
    message["Subject"] = subject

    html_part = MIMEText(html_content, "html")
    message.attach(html_part)

    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:

            server.ehlo()
            server.starttls()
            server.ehlo()

            server.login(
                SMTP_EMAIL,
                SMTP_PASSWORD
            )

            server.sendmail(
                SMTP_EMAIL,
                recipient_email,
                message.as_string()
            )

        print(f"Email sent successfully to {recipient_email}")

        return True

    except Exception as error:

        print(f"Email sending failed: {error}")

        raise
