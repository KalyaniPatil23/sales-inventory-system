
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.database import engine, Base
from app import models

from app.routers.product import router as product_router
from app.routers.customer import router as customer_router
from app.routers.inventory import router as inventory_router
from app.routers.sales_order import router as sales_order_router
from app.routers.auth import router as auth_router
from app.routers.approval import router as approval_router
from app.routers.dashboard import router as dashboard_router


# Create database tables
Base.metadata.create_all(bind=engine)


# Create FastAPI application
app = FastAPI(
    title="Sales & Inventory Management System",
    description="Backend API for managing sales and inventory",
    version="1.0.0"
)


# Register API routers
app.include_router(auth_router)
app.include_router(product_router)
app.include_router(customer_router)
app.include_router(inventory_router)
app.include_router(sales_order_router)
app.include_router(approval_router)
app.include_router(dashboard_router)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Home API
@app.get("/")
def home():
    return {
        "message": "Welcome to Sales & Inventory Management System",
        "status": "Backend is running successfully"
    }


# Health check API
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "Sales & Inventory Management System"
    }


# Database check API
@app.get("/db-check")
def database_check():
    try:
        with engine.connect() as connection:
            result = connection.execute(text("SELECT DATABASE()"))
            database_name = result.scalar()

        return {
            "status": "success",
            "message": "MySQL connected successfully",
            "database": database_name
        }

    except Exception as error:
        return {
            "status": "failed",
            "message": str(error)
        }
