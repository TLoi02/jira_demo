import uuid
import enum
from sqlalchemy import Column, String, Text, Integer, ForeignKey, DateTime, Enum, Numeric, func, text
from sqlalchemy.dialects.postgresql import UUID
from app.core.db import Base

class StatusCategory(str, enum.Enum):
    BACKLOG = "BACKLOG"
    TO_DO = "TO_DO"
    IN_PROGRESS = "IN_PROGRESS"
    DONE = "DONE"

class Priority(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    BLOCKER = "BLOCKER"

class Task(Base):
    __tablename__ = "tasks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, server_default=text("gen_random_uuid()"))
    short_id = Column(String(20), nullable=False)
    title = Column(Text, nullable=False)
    description = Column(Text)
    status = Column(Enum(StatusCategory), default=StatusCategory.BACKLOG, nullable=False)
    priority = Column(Enum(Priority), default=Priority.MEDIUM, nullable=False)

    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    reporter_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    assignee_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    sprint_id = Column(UUID(as_uuid=True), ForeignKey("sprints.id"))

    estimate = Column(Integer)
    rank = Column(Numeric)

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
