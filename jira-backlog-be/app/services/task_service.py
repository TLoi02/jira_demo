from typing import List, Optional, Tuple
from uuid import UUID
from app.repositories.task_repository import TaskRepository
from app.models.task import Task
from app.schemas.task import TaskCreate, TaskUpdate

class TaskService:
    def __init__(self, task_repo: TaskRepository):
        self.task_repo = task_repo

    def get_tasks(self, skip: int = 0, limit: int = 1000) -> Tuple[List[Task], int]:
        return self.task_repo.get_all(skip, limit)

    def get_task(self, task_id: UUID) -> Optional[Task]:
        return self.task_repo.get_by_id(task_id)

    def create_task(self, task_in: TaskCreate) -> Task:
        # Business logic: generate short_id
        # In a real app, this would query the project code and next number
        short_id = "TASK-101" 
        
        task_data = task_in.model_dump(exclude_unset=True, by_alias=False)
        task_data["short_id"] = short_id
        
        return self.task_repo.create(task_data)

    def update_task(self, task_id: UUID, task_in: TaskUpdate) -> Optional[Task]:
        db_obj = self.task_repo.get_by_id(task_id)
        if not db_obj:
            return None
        
        update_data = task_in.model_dump(exclude_unset=True, by_alias=False)
        return self.task_repo.update(db_obj, update_data)

    def delete_task(self, task_id: UUID) -> bool:
        db_obj = self.task_repo.get_by_id(task_id)
        if not db_obj:
            return False
        self.task_repo.delete(db_obj)
        return True
