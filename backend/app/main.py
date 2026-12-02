
from fastapi import FastAPI
from app.database import engine, Base
from app import models
from app.routers.product import router as product_router
from app.routers.customer import router as customer_router
from app.routers.inventory import router as inventory_router
from fastapi.middleware.cors import CORSMiddleware

Base.metadata.create_all(bind=engine)

# Create FastAPI application
app = FastAPI(
    title="Sales & Inventory Management System",
    description="Backend API for managing sales and inventory",
    version="1.0.0"
)

app.include_router(product_router)
app.include_router(customer_router)
app.include_router(inventory_router)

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
