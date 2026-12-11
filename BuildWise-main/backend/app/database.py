"""SQLite3 database initialization, transaction helper, and safe migration."""

from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
import sqlite3

from app.services.cost_service import compute_project_financials

SAMPLE_PROJECTS_MIGRATION = [
    {
        "project_name": "Krishna Riverside Residence",
        "building_type": "Residential Building",
        "location": "Vijayawada, Andhra Pradesh",
        "construction_area": 2000,
        "number_of_floors": 2,
        "available_budget": 5000000,
        "status": "Active",
        "progress": 58,
    },
    {
        "project_name": "HITEC Skyline Commercial Hub",
        "building_type": "Commercial Complex",
        "location": "Hyderabad, Telangana",
        "construction_area": 22000,
        "number_of_floors": 6,
        "available_budget": 65000000,
        "status": "Active",
        "progress": 64,
    },
    {
        "project_name": "Indiranagar Horizon Towers",
        "building_type": "Residential Tower",
        "location": "Bengaluru, Karnataka",
        "construction_area": 38000,
        "number_of_floors": 10,
        "available_budget": 125000000,
        "status": "Active",
        "progress": 42,
    },
    {
        "project_name": "Sriperumbudur Logistics Park",
        "building_type": "Industrial Warehouse",
        "location": "Chennai, Tamil Nadu",
        "construction_area": 45000,
        "number_of_floors": 2,
        "available_budget": 78000000,
        "status": "Completed",
        "progress": 100,
    },
    {
        "project_name": "Deccan Medical & Diagnostics Wing",
        "building_type": "Healthcare Facility",
        "location": "Pune, Maharashtra",
        "construction_area": 18500,
        "number_of_floors": 4,
        "available_budget": 55000000,
        "status": "Planning",
        "progress": 18,
    },
]


def utc_now_iso() -> str:
    """Return current UTC ISO-8601 timestamp string."""
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def open_connection(db_path: Path) -> sqlite3.Connection:
    """Open a configured SQLite3 connection with Row mapping."""
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


@contextmanager
def db_transaction(db_path: Path):
    """Context manager providing an atomic SQLite3 transaction."""
    conn = open_connection(db_path)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def _ensure_optional_columns(conn: sqlite3.Connection) -> None:
    """Safely add non-destructive columns if upgrading an existing projects table."""
    existing_cols = {
        row["name"] for row in conn.execute("PRAGMA table_info(projects)").fetchall()
    }
    if "status" not in existing_cols:
        conn.execute(
            "ALTER TABLE projects ADD COLUMN status TEXT NOT NULL DEFAULT 'Active'"
        )
    if "progress" not in existing_cols:
        conn.execute(
            "ALTER TABLE projects ADD COLUMN progress INTEGER NOT NULL DEFAULT 15"
        )


def init_db(db_path: Path, seed_initial: bool = True) -> None:
    """Initialize SQLite3 tables and safely migrate initial sample projects once."""
    with db_transaction(db_path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS projects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_name TEXT NOT NULL,
                building_type TEXT NOT NULL,
                location TEXT NOT NULL,
                construction_area REAL NOT NULL CHECK (construction_area > 0),
                number_of_floors INTEGER NOT NULL CHECK (number_of_floors >= 1),
                available_budget REAL NOT NULL CHECK (available_budget >= 0),
                base_cost REAL NOT NULL CHECK (base_cost >= 0),
                estimated_total_cost REAL NOT NULL CHECK (estimated_total_cost >= 0),
                budget_status TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Active',
                progress INTEGER NOT NULL DEFAULT 15 CHECK (progress >= 0 AND progress <= 100),
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            """
        )
        _ensure_optional_columns(conn)

        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS app_metadata (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );
            """
        )

        migrated = conn.execute(
            "SELECT value FROM app_metadata WHERE key = 'initial_projects_migrated'"
        ).fetchone()

        if migrated is None:
            existing_count = conn.execute("SELECT COUNT(*) AS cnt FROM projects").fetchone()["cnt"]
            if seed_initial and existing_count == 0:
                now = utc_now_iso()
                for sample in SAMPLE_PROJECTS_MIGRATION:
                    financials = compute_project_financials(
                        building_type=sample["building_type"],
                        location=sample["location"],
                        construction_area=sample["construction_area"],
                        number_of_floors=sample["number_of_floors"],
                        available_budget=sample["available_budget"],
                    )
                    conn.execute(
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
                            sample["project_name"],
                            sample["building_type"],
                            sample["location"],
                            sample["construction_area"],
                            sample["number_of_floors"],
                            sample["available_budget"],
                            financials["base_cost"],
                            financials["estimated_total_cost"],
                            financials["budget_status"],
                            sample["status"],
                            sample["progress"],
                            now,
                            now,
                        ),
                    )

            conn.execute(
                "INSERT OR REPLACE INTO app_metadata (key, value) VALUES ('initial_projects_migrated', '1')"
            )
