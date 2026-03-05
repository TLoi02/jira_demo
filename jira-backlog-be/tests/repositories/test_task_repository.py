import pytest
from uuid import uuid4
from decimal import Decimal
from app.repositories.task_repository import TaskRepository
from app.models.task import Task, StatusCategory, Priority
from app.models.user import User
from app.models.project import Project

def test_create_task_repository(db):
    # Setup
    repo = TaskRepository(db)
    user = User(username="test_user", name="Test", email="test@test.com")
    project = Project(name="Test Project", key="TEST")
    db.add(user)
    db.add(project)
    db.commit()

    task_data = {
        "short_id": "TEST-1",
        "title": "Test Task",
        "status": StatusCategory.BACKLOG,
        "priority": Priority.MEDIUM,
        "project_id": project.id,
        "reporter_id": user.id,
        "rank": Decimal("1.0")
    }

    # Execute
    task = repo.create(task_data)

    # Assert
    assert task.id is not None
    assert task.title == "Test Task"
    assert task.short_id == "TEST-1"

def test_get_all_tasks_repository(db):
    # Setup
    repo = TaskRepository(db)
    user = User(username="test_user", name="Test", email="test@test.com")
    project = Project(name="Test Project", key="TEST")
    db.add(user)
    db.add(project)
    db.commit()
    
    task1 = Task(short_id="T-1", title="T1", project_id=project.id, reporter_id=user.id, rank=1)
    task2 = Task(short_id="T-2", title="T2", project_id=project.id, reporter_id=user.id, rank=2)
    db.add(task1)
    db.add(task2)
    db.commit()

    # Execute
    items, total = repo.get_all()

    # Assert
    assert total == 2
    assert len(items) == 2
