from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Jira Backlog API"
    API_V1_STR: str = "/api/v1"
    VERSION: str = "1.0.0"
    DESCRIPTION: str = "A layered architecture FastAPI for Jira Backlog management"
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/jira_backlog"

    class Config:
        case_sensitive = True

settings = Settings()
