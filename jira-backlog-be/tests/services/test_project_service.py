from unittest.mock import MagicMock
from app.services.project_service import ProjectService
from app.repositories.project_repository import ProjectRepository

def test_get_projects_service():
    # Setup mock repo
    mock_repo = MagicMock(spec=ProjectRepository)
    mock_repo.get_all.return_value = (["proj1", "proj2"], 2)
    
    service = ProjectService(mock_repo)

    # Execute
    items, total = service.get_projects()

    # Assert
    assert total == 2
    assert len(items) == 2
    mock_repo.get_all.assert_called_once()
