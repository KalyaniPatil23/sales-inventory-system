
# Inventra – Smart Business Management

Inventra is a full-stack Sales and Inventory Management System designed to simplify business operations, manage inventory, track sales orders, and streamline order approvals.

## Features

- JWT-based authentication
- Role-based access control (Admin, Manager, Sales)
- Dashboard with business statistics and sales analytics
- Product management
- Customer management
- Inventory management and stock adjustments
- Sales order creation and tracking
- Automatic stock reservation for pending orders
- Manager/Admin sales order approval and rejection
- Email notifications for order approvals and rejections

## Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React
- Recharts

### Backend
- Python
- FastAPI
- SQLAlchemy
- MySQL
- JWT Authentication
- Pydantic

### Integrations
- Gmail SMTP for email notifications
- FastAPI Swagger UI for API documentation

## Project Structure

```text
Inventra/
├── backend/
│   └── app/
│       ├── core/
│       ├── models/
│       ├── routers/
│       ├── schemas/
│       ├── services/
│       ├── database.py
│       └── main.py
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── services/
│       └── main.jsx
│
├── README.md
└── .gitignore
```

## Prerequisites

Install the following before running the project:

- Node.js and npm
- Python 3.10+
- MySQL Server
- Git

## Database Setup

Create the MySQL database:

```sql
CREATE DATABASE sales_inventory_db;
```

Configure your database connection in the backend environment file.

## Backend Setup

Open a terminal:

```bash
cd backend

python -m venv venv
```

Activate the virtual environment.

Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables in your backend `.env` file.

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

Swagger API Documentation:

http://127.0.0.1:8000/docs

## Frontend Setup

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Frontend URL:

http://localhost:5173

## Environment Configuration

Configure the following values in your backend `.env` file using your actual project settings:

```env
DATABASE_URL=your_mysql_connection_string
JWT_SECRET_KEY=your_secure_secret_key
ORDER_APPROVAL_THRESHOLD=10000

# Gmail SMTP configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your_email@gmail.com
SMTP_PASSWORD=your_gmail_app_password
```

Never commit real credentials, passwords, or secret keys to GitHub.

## Application Workflow

1. Login using valid user credentials.
2. View business statistics on the dashboard.
3. Manage products and customers.
4. Initialize inventory and manage stock.
5. Create sales orders.
6. Orders above the configured approval threshold require Manager/Admin approval.
7. Managers/Admins can approve or reject pending orders.
8. Email notifications are sent for relevant order approval/rejection events.

## User Roles

| Feature | Admin | Manager | Sales |
|---|---|---|---|
| Dashboard | Yes | Yes | Yes |
| Product Management | Yes | Yes | As configured |
| Customer Management | Yes | Yes | As configured |
| Inventory Management | Yes | Yes | As configured |
| Create Sales Orders | Yes | Yes | Yes |
| View All Orders | Yes | Yes | Own Orders |
| Approve/Reject Orders | Yes | Yes | No |

## API Documentation

FastAPI provides interactive API documentation through Swagger UI:

http://127.0.0.1:8000/docs

## Security Notes

- Passwords are stored as hashes.
- Authentication uses JWT access tokens.
- Protected APIs enforce role-based permissions.
- Sensitive environment variables must not be committed to the repository.

## Author

Developed as a Full Stack Web Development Assignment.

**Project:** Inventra – Smart Business Management
