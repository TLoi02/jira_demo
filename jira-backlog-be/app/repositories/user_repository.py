from sqlalchemy.orm import Session
from uuid import UUID
from typing import List, Optional, Tuple
from app.models.user import User

class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 1000) -> Tuple[List[User], int]:
        total = self.db.query(User).count()
        items = self.db.query(User).offset(skip).limit(limit).all()
        return items, total

    def get_by_id(self, user_id: UUID) -> Optional[User]:
        return self.db.query(User).filter(User.id == user_id).first()
