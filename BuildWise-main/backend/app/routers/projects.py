"""REST API endpoints for SQLite3 project persistence."""

from fastapi import APIRouter, status

from app.config import get_settings
from app.schemas import (
    DeleteProjectResponse,
    ProjectCreate,
    ProjectResponse,
    ProjectUpdate,
)
from app.services import project_service

router = APIRouter(prefix="/api/projects", tags=["projects"])


@router.get("", response_model=list[ProjectResponse])
def get_all_projects():
    """Retrieve all construction projects stored in SQLite3."""
    return project_service.list_projects(get_settings().db_path)


@router.get("/{project_id}", response_model=ProjectResponse)
def get_single_project(project_id: int):
    """Retrieve a single construction project by ID."""
    return project_service.get_project_by_id(get_settings().db_path, project_id)


@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_new_project(payload: ProjectCreate):
    """Validate, calculate financials, and persist a new project to SQLite3."""
    return project_service.create_project(get_settings().db_path, payload)


@router.put("/{project_id}", response_model=ProjectResponse)
def update_existing_project(project_id: int, payload: ProjectUpdate):
    """Update an existing construction project in SQLite3."""
    return project_service.update_project(get_settings().db_path, project_id, payload)


@router.delete("/{project_id}", response_model=DeleteProjectResponse)
def delete_existing_project(project_id: int):
    """Delete a construction project from SQLite3."""
    project_service.delete_project(get_settings().db_path, project_id)
    return DeleteProjectResponse(
        deleted=True,
        id=project_id,
        message=f"Project {project_id} deleted successfully.",
    )
