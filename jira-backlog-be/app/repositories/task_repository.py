from sqlalchemy.orm import Session
from uuid import UUID
from typing import List, Optional, Any, Dict, Tuple
from app.models.task import Task

class TaskRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 1000) -> Tuple[List[Task], int]:
        total = self.db.query(Task).count()
        items = self.db.query(Task).offset(skip).limit(limit).all()
        return items, total

    def get_by_id(self, task_id: UUID) -> Optional[Task]:
        return self.db.query(Task).filter(Task.id == task_id).first()

    def create(self, task_data: Dict[str, Any]) -> Task:
        db_obj = Task(**task_data)
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return db_obj

    def update(self, db_obj: Task, update_data: Dict[str, Any]) -> Task:
        for field in update_data:
            setattr(db_obj, field, update_data[field])
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return db_obj

    def delete(self, db_obj: Task) -> None:
        self.db.delete(db_obj)
        self.db.commit()
