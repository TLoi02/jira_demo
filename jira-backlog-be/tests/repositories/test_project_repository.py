import pytest
from app.repositories.project_repository import ProjectRepository
from app.models.project import Project

def test_get_all_projects(db):
    # Setup
    repo = ProjectRepository(db)
    project1 = Project(name="Project 1", key="P1")
    project2 = Project(name="Project 2", key="P2")
    db.add(project1)
    db.add(project2)
    db.commit()

    # Execute
    items, total = repo.get_all()

    # Assert
    assert total == 2
    assert len(items) == 2
    assert items[0].name == "Project 1"

def test_get_project_by_id(db):
    # Setup
    repo = ProjectRepository(db)
    project = Project(name="Project 1", key="P1")
    db.add(project)
    db.commit()
    db.refresh(project)

    # Execute
    result = repo.get_by_id(project.id)

    # Assert
    assert result is not None
    assert result.id == project.id
    assert result.name == "Project 1"
