from fastapi import APIRouter
from app.api.v1.endpoints import tasks, projects, users

api_router = APIRouter()
api_router.include_router(tasks.router, prefix="/tasks", tags=["Tasks"])
api_router.include_router(projects.router, prefix="/projects", tags=["Projects"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
