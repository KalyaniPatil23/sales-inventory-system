
from app.services.email_service import send_email


def send_approval_notification_to_manager(
    manager_email: str,
    order_number: str,
    customer_name: str,
    order_amount,
    requested_by: str
):
    subject = f"Approval Required - Order {order_number}"

    html_content = f"""
    <html>
    <body style="font-family: Arial, sans-serif; color: #333;">

        <h2 style="color: #2563eb;">
            Sales Order Approval Required
        </h2>

        <p>Hello Manager,</p>

        <p>
            A new sales order requires your approval.
        </p>

        <table cellpadding="10"
               cellspacing="0"
               border="1"
               style="border-collapse: collapse;">

            <tr>
                <td><b>Order Number</b></td>
                <td>{order_number}</td>
            </tr>

            <tr>
                <td><b>Customer</b></td>
                <td>{customer_name}</td>
            </tr>

            <tr>
                <td><b>Order Amount</b></td>
                <td>₹{order_amount}</td>
            </tr>

            <tr>
                <td><b>Requested By</b></td>
                <td>{requested_by}</td>
            </tr>

            <tr>
                <td><b>Status</b></td>
                <td style="color: #d97706;">
                    PENDING APPROVAL
                </td>
            </tr>

        </table>

        <p>
            Please log in to the Sales & Inventory
            Management System to review this order.
        </p>

        <p>Regards,<br>
        Sales & Inventory Management System</p>

    </body>
    </html>
    """

    return send_email(
        recipient_email=manager_email,
        subject=subject,
        html_content=html_content
    )
