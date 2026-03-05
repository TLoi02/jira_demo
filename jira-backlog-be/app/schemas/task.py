from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import Optional
from app.models.task import StatusCategory, Priority
from decimal import Decimal

class TaskBase(BaseModel):
    model_config = ConfigDict(populate_by_name=True, from_attributes=True)

    status: StatusCategory
    title: str
    description: Optional[str] = None
    priority: Priority
    project_id: UUID = Field(..., alias="projectId")
    reporter_id: UUID = Field(..., alias="reporterId")
    assignee_id: Optional[UUID] = Field(None, alias="assigneeId")
    estimate: Optional[int] = None
    rank: Decimal = Field(..., alias="order")

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    model_config = ConfigDict(populate_by_name=True, from_attributes=True)

    status: Optional[StatusCategory] = None
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[Priority] = None
    project_id: Optional[UUID] = Field(None, alias="projectId")
    reporter_id: Optional[UUID] = Field(None, alias="reporterId")
    assignee_id: Optional[UUID] = Field(None, alias="assigneeId")
    estimate: Optional[int] = None
    rank: Optional[Decimal] = Field(None, alias="order")

class Task(TaskBase):
    id: UUID
    short_id: str = Field(..., alias="shortId")
    created_at: datetime = Field(..., alias="createdAt")
    updated_at: datetime = Field(..., alias="updatedAt")
