from typing import List, Tuple
from app.repositories.project_repository import ProjectRepository
from app.models.project import Project

class ProjectService:
    def __init__(self, project_repo: ProjectRepository):
        self.project_repo = project_repo

    def get_projects(self, skip: int = 0, limit: int = 1000) -> Tuple[List[Project], int]:
        return self.project_repo.get_all(skip, limit)
