"""SQLite3 CRUD data access service for BuildWise projects."""

from pathlib import Path
import sqlite3

from fastapi import HTTPException, status

from app.database import db_transaction, open_connection, utc_now_iso
from app.schemas import ProjectCreate, ProjectResponse, ProjectUpdate
from app.services.cost_service import compute_project_financials


def _row_to_project(row: sqlite3.Row) -> ProjectResponse:
    return ProjectResponse(
        id=row["id"],
        project_name=row["project_name"],
        building_type=row["building_type"],
        location=row["location"],
        construction_area=row["construction_area"],
        number_of_floors=row["number_of_floors"],
        available_budget=row["available_budget"],
        base_cost=row["base_cost"],
        estimated_total_cost=row["estimated_total_cost"],
        budget_status=row["budget_status"],
        status=row["status"],
        progress=row["progress"],
        created_at=row["created_at"],
        updated_at=row["updated_at"],
    )


def list_projects(db_path: Path) -> list[ProjectResponse]:
    """Retrieve all saved projects ordered with newest entries first."""
    conn = open_connection(db_path)
    try:
        rows = conn.execute(
            """
            SELECT id, project_name, building_type, location, construction_area,
                   number_of_floors, available_budget, base_cost,
                   estimated_total_cost, budget_status, status, progress,
                   created_at, updated_at
            FROM projects
            ORDER BY id DESC
            """
        ).fetchall()
        return [_row_to_project(row) for row in rows]
    finally:
        conn.close()


def get_project_by_id(db_path: Path, project_id: int) -> ProjectResponse:
    """Retrieve a single project by primary key id."""
    conn = open_connection(db_path)
    try:
        row = conn.execute(
            """
            SELECT id, project_name, building_type, location, construction_area,
                   number_of_floors, available_budget, base_cost,
                   estimated_total_cost, budget_status, status, progress,
                   created_at, updated_at
            FROM projects
            WHERE id = ?
            """,
            (project_id,),
        ).fetchone()
        if row is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Project with id {project_id} was not found.",
            )
        return _row_to_project(row)
    finally:
        conn.close()


def create_project(db_path: Path, payload: ProjectCreate) -> ProjectResponse:
    """Calculate financials and insert a new project inside a SQLite3 transaction."""
    financials = compute_project_financials(
        building_type=payload.building_type,
        location=payload.location,
        construction_area=payload.construction_area,
        number_of_floors=payload.number_of_floors,
        available_budget=payload.available_budget,
    )
    now = utc_now_iso()

    with db_transaction(db_path) as conn:
        cursor = conn.execute(
            """
            INSERT INTO projects (
                project_name,
                building_type,
                location,
                construction_area,
                number_of_floors,
                available_budget,
                base_cost,
                estimated_total_cost,
                budget_status,
                status,
                progress,
                created_at,
                updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload.project_name,
                payload.building_type,
                payload.location,
                payload.construction_area,
                payload.number_of_floors,
                payload.available_budget,
                financials["base_cost"],
                financials["estimated_total_cost"],
                financials["budget_status"],
                payload.status,
                payload.progress,
                now,
                now,
            ),
        )
        new_id = cursor.lastrowid
        row = conn.execute("SELECT * FROM projects WHERE id = ?", (new_id,)).fetchone()
        return _row_to_project(row)


def update_project(db_path: Path, project_id: int, payload: ProjectUpdate) -> ProjectResponse:
    """Update an existing project in SQLite3 and recompute costs atomically."""
    with db_transaction(db_path) as conn:
        existing = conn.execute(
            "SELECT * FROM projects WHERE id = ?",
            (project_id,),
        ).fetchone()
        if existing is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Project with id {project_id} was not found.",
            )

        project_name = (
            payload.project_name if payload.project_name is not None else existing["project_name"]
        )
        building_type = (
            payload.building_type if payload.building_type is not None else existing["building_type"]
        )
        location = payload.location if payload.location is not None else existing["location"]
        construction_area = (
            payload.construction_area
            if payload.construction_area is not None
            else existing["construction_area"]
        )
        number_of_floors = (
            payload.number_of_floors
            if payload.number_of_floors is not None
            else existing["number_of_floors"]
        )
        available_budget = (
            payload.available_budget
            if payload.available_budget is not None
            else existing["available_budget"]
        )
        project_status = payload.status if payload.status is not None else existing["status"]
        progress = payload.progress if payload.progress is not None else existing["progress"]

        financials = compute_project_financials(
            building_type=building_type,
            location=location,
            construction_area=construction_area,
            number_of_floors=number_of_floors,
            available_budget=available_budget,
        )
        now = utc_now_iso()

        conn.execute(
            """
            UPDATE projects
            SET project_name = ?,
                building_type = ?,
                location = ?,
                construction_area = ?,
                number_of_floors = ?,
                available_budget = ?,
                base_cost = ?,
                estimated_total_cost = ?,
                budget_status = ?,
                status = ?,
                progress = ?,
                updated_at = ?
            WHERE id = ?
            """,
            (
                project_name,
                building_type,
                location,
                construction_area,
                number_of_floors,
                available_budget,
                financials["base_cost"],
                financials["estimated_total_cost"],
                financials["budget_status"],
                project_status,
                progress,
                now,
                project_id,
            ),
        )
        updated = conn.execute("SELECT * FROM projects WHERE id = ?", (project_id,)).fetchone()
        return _row_to_project(updated)


def delete_project(db_path: Path, project_id: int) -> None:
    """Delete a project record by id inside a SQLite3 transaction."""
    with db_transaction(db_path) as conn:
        cursor = conn.execute("DELETE FROM projects WHERE id = ?", (project_id,))
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Project with id {project_id} was not found.",
            )
