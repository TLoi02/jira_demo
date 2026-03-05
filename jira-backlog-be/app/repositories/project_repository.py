from sqlalchemy.orm import Session
from typing import List, Optional, Tuple
from app.models.project import Project

class ProjectRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 1000) -> Tuple[List[Project], int]:
        total = self.db.query(Project).count()
        items = self.db.query(Project).offset(skip).limit(limit).all()
        return items, total

    def get_by_id(self, project_id: str) -> Optional[Project]:
        return self.db.query(Project).filter(Project.id == project_id).first()
