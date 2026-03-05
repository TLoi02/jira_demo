# Jira Backlog Management System

This is a full-stack Jira Backlog management application built with **FastAPI** (Backend) and **React/Vite** (Frontend). It features a layered architecture on the backend and a modern Kanban-style board on the frontend.

## Project Structure

- `jira-backlog-be/`: FastAPI backend with SQLAlchemy and PostgreSQL.
- `jira-backlog-fe/`: React frontend with TanStack Router, TanStack Query, and Tailwind CSS.

## Quick Start (Docker Compose)

The easiest way to review and run the project is using Docker Compose. This will set up the Backend (API), Frontend (Client), and the PostgreSQL Database.

### Prerequisites
- [Docker](https://www.docker.com/get-started)
- [Docker Compose](https://docs.docker.com/compose/install/)

### Running the Project

1. **Clone the repository** (if you haven't already).
2. **Navigate to the root directory**:
   ```bash
   cd jira-demo
   ```
3. **Start the services**:
   ```bash
   docker-compose up --build
   ```
   This command will:
   - Build the backend and frontend Docker images.
   - Start a PostgreSQL database.
   - Run the backend at [http://localhost:8000](http://localhost:8000).
   - Run the frontend at [http://localhost:3000](http://localhost:3000).

### Accessing the Application

- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **API Documentation (Swagger UI)**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **API Health Check**: [http://localhost:8000/health](http://localhost:8000/health)

## Local Development (Manual Setup)

### Backend (`jira-backlog-be`)
1. Create a virtual environment: `python -m venv venv`
2. Activate it: `source venv/bin/activate` (or `venv\Scripts\activate` on Windows)
3. Install dependencies: `pip install -r requirements.txt`
4. Run the API: `uvicorn app.main:app --reload`

### Frontend (`jira-backlog-fe`)
1. Install dependencies: `pnpm install`
2. Run development server: `pnpm dev`

## Key Features
- **Layered Architecture**: Backend follows Repository/Service patterns for clean separation of concerns.
- **Kanban Board**: Drag-and-drop task management.
- **Auto-generated Documentation**: Full API documentation via Swagger UI.
- **Type Safety**: End-to-end type safety with Pydantic (BE) and TypeScript (FE).
