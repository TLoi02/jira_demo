import uuid
from sqlalchemy import Column, String, text
from sqlalchemy.dialects.postgresql import UUID
from app.core.db import Base

class Sprint(Base):
    __tablename__ = "sprints"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, server_default=text("gen_random_uuid()"))
    name = Column(String)
