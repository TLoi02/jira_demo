# Jira Backlog Backend API

A robust, layered architecture FastAPI application for managing Jira backlogs. This project follows clean architecture principles, separating concerns into models, repositories, services, and API endpoints.

## Project Structure

```text
├── app/
│   ├── api/            # API Route handlers (v1)
│   ├── core/           # Global configuration and settings
│   ├── models/         # Database models (User, Project, Task, Sprint)
│   ├── repositories/   # Data access layer
│   ├── schemas/        # Pydantic schemas (DTOs)
│   ├── services/       # Business logic layer
│   └── main.py         # Application entry point
├── tests/              # Unit and integration tests
├── Dockerfile          # Docker build configuration
├── docker-compose.yml  # Docker services configuration
├── schema.sql          # Manual SQL initialization script
├── pytest.ini          # Testing configuration
└── requirements.txt    # Project dependencies
```

## Getting Started

### Prerequisites

- Python 3.9+
- Docker & Docker Compose

### Installation

1. **Clone the repository:**

   ```bash
   git clone <repository-url>
   cd jira-backlog-BE
   ```

2. **Run with Docker (Recommended):**

   ```bash
   docker-compose up --build
   ```

   The API will be available at `http://localhost:8000`.

3. **Manual Installation:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

## Database Setup (Manual)

If you are not using the automatic table creation, you can manually initialize your PostgreSQL database using the `schema.sql` file:

```bash
docker-compose exec -T db psql -U postgres -d jira_backlog < schema.sql
```

## Running Tests

The project uses `pytest` for unit and integration testing.

### Run all tests:

```bash
pytest
```

### Test structure:

- **Repositories**: Database interaction tests in `tests/repositories/`.
- **Services**: Business logic tests in `tests/services/` (uses mocks).
- **API**: Endpoints and response validation in `tests/api/`.

## API Documentation

Once the server is running, explore the API using the built-in interactive documentation:

- **Swagger UI:** [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc:** [http://localhost:8000/redoc](http://localhost:8000/redoc)

## Core Features
