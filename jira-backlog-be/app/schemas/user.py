from pydantic import BaseModel, ConfigDict, Field
from uuid import UUID
from datetime import datetime
from typing import Optional

class UserBase(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)
    name: str
    email: str
    avatar_url: Optional[str] = Field(None, alias="avatarUrl")

class UserCreate(UserBase):
    username: str

class User(UserBase):
    id: UUID
    created_at: datetime = Field(..., alias="createdAt")
