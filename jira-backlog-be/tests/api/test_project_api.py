import pytest
from app.models.project import Project

def test_read_projects_api(client, db):
    # Setup database via SQLAlchemy for the test client to see
    project = Project(name="Project X", key="X")
    db.add(project)
    db.commit()

    # Execute
    response = client.get("/api/v1/projects/")

    # Assert
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 1
    assert data["items"][0]["name"] == "Project X"
    assert data["items"][0]["key"] == "X"
