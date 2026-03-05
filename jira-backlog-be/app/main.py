import uvicorn
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.api.v1.api import api_router
from app.core.config import settings
from app.core.db import engine, Base
# Import models to ensure they are registered with Base
from app.models.user import User
from app.models.project import Project
from app.models.sprint import Sprint
from app.models.task import Task

def init_db():
    # Ensure pgcrypto extension is enabled for gen_random_uuid()
    with engine.connect() as connection:
        connection.execute(text('CREATE EXTENSION IF NOT EXISTS "pgcrypto";'))
        connection.commit()

    # Create tables automatically (FastAPI way without migration)
    Base.metadata.create_all(bind=engine)
    
    # Run schema.sql for triggers, enums, and seed data
    schema_path = os.path.join(os.getcwd(), "schema.sql")
    if os.path.exists(schema_path):
        with open(schema_path, "r") as f:
            schema_sql = f.read()
        
        with engine.connect() as connection:
            # PostgreSQL requires executing multiple statements differently depending on the driver
            # but usually, we can just execute the whole block if the driver supports it.
            # We use text() to ensure SQLAlchemy handles it correctly.
            connection.execute(text(schema_sql))
            connection.commit()

# Initialize DB
init_db()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=settings.DESCRIPTION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Set up CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For demo purposes, allow all. You can restrict this to ["http://localhost:3000"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/", include_in_schema=False)
def read_root():
    return {"message": "Welcome to Jira Backlog API"}

@app.get("/health", tags=["Infrastructure"])
def health_check():
    """
    Check if the API is up and running.
    """
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
