from typing import List, Optional, Tuple
from uuid import UUID
from app.repositories.user_repository import UserRepository
from app.models.user import User

class UserService:
    def __init__(self, user_repo: UserRepository):
        self.user_repo = user_repo

    def get_users(self, skip: int = 0, limit: int = 1000) -> Tuple[List[User], int]:
        return self.user_repo.get_all(skip, limit)

    def get_user(self, user_id: UUID) -> Optional[User]:
        return self.user_repo.get_by_id(user_id)
