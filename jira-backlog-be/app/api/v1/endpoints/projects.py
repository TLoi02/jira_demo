from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Any
from app.core.db import get_db
from app.repositories.project_repository import ProjectRepository
from app.services.project_service import ProjectService
from app.schemas.project import Project
from app.schemas.pagination import PagedResponse

router = APIRouter()

def get_project_service(db: Session = Depends(get_db)) -> ProjectService:
    repo = ProjectRepository(db)
    return ProjectService(repo)

@router.get("/", response_model=PagedResponse[Project])
def read_projects(
    service: ProjectService = Depends(get_project_service),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=1000),
) -> Any:
    """
    Retrieve projects with pagination.
    """
    skip = (page - 1) * size
    items, total = service.get_projects(skip=skip, limit=size)
    return PagedResponse.create(items=items, total=total, page=page, size=size)
