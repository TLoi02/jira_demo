from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from uuid import UUID
from typing import Any
from app.core.db import get_db
from app.repositories.task_repository import TaskRepository
from app.services.task_service import TaskService
from app.schemas.task import Task, TaskCreate, TaskUpdate
from app.schemas.pagination import PagedResponse

router = APIRouter()

def get_task_service(db: Session = Depends(get_db)) -> TaskService:
    repo = TaskRepository(db)
    return TaskService(repo)

@router.get("/", response_model=PagedResponse[Task])
def read_tasks(
    service: TaskService = Depends(get_task_service),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=1000),
) -> Any:
    """
    Retrieve tasks with pagination.
    """
    skip = (page - 1) * size
    items, total = service.get_tasks(skip=skip, limit=size)
    return PagedResponse.create(items=items, total=total, page=page, size=size)

@router.post("/", response_model=Task)
def create_task(
    *,
    service: TaskService = Depends(get_task_service),
    task_in: TaskCreate
) -> Any:
    """
    Create a new task.
    """
    return service.create_task(task_in)

@router.patch("/{id}", response_model=Task)
def update_task(
    *,
    service: TaskService = Depends(get_task_service),
    id: UUID,
    task_in: TaskUpdate
) -> Any:
    """
    Update a task.
    """
    task = service.update_task(id, task_in)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

@router.get("/{id}", response_model=Task)
def read_task(
    *,
    service: TaskService = Depends(get_task_service),
    id: UUID,
) -> Any:
    """
    Get task by ID.
    """
    task = service.get_task(id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

@router.delete("/{id}", status_code=204)
def delete_task(
    *,
    service: TaskService = Depends(get_task_service),
    id: UUID,
) -> None:
    """
    Delete a task.
    """
    success = service.delete_task(id)
    if not success:
        raise HTTPException(status_code=404, detail="Task not found")
    return None
