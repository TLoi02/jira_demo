from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from typing import Any
from app.core.db import get_db
from app.repositories.user_repository import UserRepository
from app.services.user_service import UserService
from app.schemas.user import User
from app.schemas.pagination import PagedResponse

router = APIRouter()

def get_user_service(db: Session = Depends(get_db)) -> UserService:
    repo = UserRepository(db)
    return UserService(repo)

@router.get("/", response_model=PagedResponse[User])
def read_users(
    service: UserService = Depends(get_user_service),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=1000),
) -> Any:
    """
    Retrieve users with pagination.
    """
    skip = (page - 1) * size
    items, total = service.get_users(skip=skip, limit=size)
    return PagedResponse.create(items=items, total=total, page=page, size=size)

@router.get("/{id}", response_model=User)
def read_user(
    *,
    service: UserService = Depends(get_user_service),
    id: UUID,
) -> Any:
    """
    Get user by ID.
    """
    user = service.get_user(id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
