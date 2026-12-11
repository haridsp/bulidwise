"""Tests for the BuildWise FastAPI + SQLite3 + Groq backend."""

from pathlib import Path
import sqlite3
import sys
from types import SimpleNamespace

from fastapi.testclient import TestClient

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.config import Settings  # noqa: E402
from app.database import init_db  # noqa: E402
from app.main import app  # noqa: E402
from app.prompts import build_system_prompt, format_inr  # noqa: E402
from app.schemas import ChatMessage, ProjectContext  # noqa: E402
from app.services.groq_service import generate_chat_reply  # noqa: E402


class FakeCompletions:
    def __init__(self, reply_text="Hello! How can I help you today?"):
        self.reply_text = reply_text
        self.last_call = None

    def create(self, **kwargs):
        self.last_call = kwargs
        return SimpleNamespace(
            model=kwargs["model"],
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(content=self.reply_text),
                )
            ],
        )


class FakeGroqClient:
    def __init__(self, reply_text="Hello! How can I help you today?"):
        self.completions = FakeCompletions(reply_text=reply_text)
        self.chat = SimpleNamespace(completions=self.completions)


def test_format_inr_indian_grouping():
    assert format_inr(5000000) == "₹50,00,000"
    assert format_inr(12500000) == "₹1,25,00,000"
    assert format_inr(4597920) == "₹45,97,920"


def test_health_endpoint_does_not_leak_key(monkeypatch, tmp_path):
    db_file = tmp_path / "test_health.db"
    monkeypatch.setenv("BUILDWISE_DB_PATH", str(db_file))
    monkeypatch.setenv("GROQ_API_KEY", "gsk_secret_test_value")
    with TestClient(app) as client:
        res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["groq_configured"] is True
    assert body["database_ready"] is True
    assert "gsk_secret_test_value" not in res.text


def test_chat_rejects_empty_message(monkeypatch, tmp_path):
    monkeypatch.setenv("BUILDWISE_DB_PATH", str(tmp_path / "test_chat.db"))
    with TestClient(app) as client:
        res = client.post("/api/chat", json={"message": "   ", "history": []})
    assert res.status_code == 400
    assert "empty" in res.json()["detail"].lower()


def test_chat_missing_api_key_returns_clear_503(monkeypatch, tmp_path):
    monkeypatch.setenv("BUILDWISE_DB_PATH", str(tmp_path / "test_chat_503.db"))
    monkeypatch.setenv("GROQ_API_KEY", "your_groq_api_key_here")
    with TestClient(app) as client:
        res = client.post("/api/chat", json={"message": "Hi", "history": []})
    assert res.status_code == 503
    assert "GROQ_API_KEY" in res.json()["detail"]


def test_generate_chat_reply_preserves_history_and_context():
    fake_client = FakeGroqClient(reply_text="2")
    settings = Settings(
        groq_api_key="gsk_test",
        groq_model="openai/gpt-oss-120b",
        allowed_origins=["http://localhost:5173"],
        db_path=Path("buildwise.db"),
    )
    project_ctx = ProjectContext(
        id=1,
        name="Krishna Riverside Residence",
        buildingType="Residential Building",
        location="Vijayawada, Andhra Pradesh",
        area=2000,
        floors=2,
        budget=5000000,
        applicableBaseRatePerSqFt=1854,
        baseConstructionCost=3708000,
        additionalExpensesTotal=704520,
        contingencyAllowance=185400,
        estimatedTotalCost=4597920,
        budgetStatus="Within Budget",
        budgetDifference=402080,
        budgetDifferenceLabel="Remaining Budget",
    )
    history = [
        ChatMessage(role="user", content="My project is a residential building."),
        ChatMessage(role="assistant", content="Understood. What would you like to know?"),
    ]

    reply, model = generate_chat_reply(
        message="1 + 1",
        history=history,
        project_context=project_ctx,
        settings=settings,
        client=fake_client,
    )

    assert reply == "2"
    assert model == "openai/gpt-oss-120b"
    sent_messages = fake_client.completions.last_call["messages"]
    assert sent_messages[0]["role"] == "system"
    assert "Krishna Riverside Residence" in sent_messages[0]["content"]
    assert "₹50,00,000" in sent_messages[0]["content"]
    assert "unrelated general question" in sent_messages[0]["content"]
    assert sent_messages[1] == {
        "role": "user",
        "content": "My project is a residential building.",
    }
    assert sent_messages[2] == {
        "role": "assistant",
        "content": "Understood. What would you like to know?",
    }
    assert sent_messages[3] == {"role": "user", "content": "1 + 1"}


def test_prompt_without_project_context():
    prompt = build_system_prompt(None)
    assert "General Conversation" in prompt
    assert "Selected BuildWise Project Context" not in prompt


def test_sqlite_crud_and_persistence_across_restart(monkeypatch, tmp_path):
    db_file = tmp_path / "buildwise_test.db"
    monkeypatch.setenv("BUILDWISE_DB_PATH", str(db_file))

    # 1. Start backend & create "Test House"
    with TestClient(app) as client:
        initial = client.get("/api/projects")
        assert initial.status_code == 200
        initial_count = len(initial.json())
        assert initial_count == 5

        create_res = client.post(
            "/api/projects",
            json={
                "project_name": "Test House",
                "building_type": "Residential Building",
                "location": "Vijayawada, Andhra Pradesh",
                "construction_area": 2000,
                "number_of_floors": 2,
                "available_budget": 5000000,
            },
        )
        assert create_res.status_code == 201
        created = create_res.json()
        created_id = created["id"]
        assert created["project_name"] == "Test House"
        assert created["base_cost"] == 3708000.0
        assert created["estimated_total_cost"] == 4597920.0
        assert created["budget_status"] == "Within Budget"

    # 2. Simulate backend stop + restart against the same SQLite3 file
    with TestClient(app) as restarted_client:
        all_after_restart = restarted_client.get("/api/projects").json()
        assert len(all_after_restart) == initial_count + 1
        assert any(p["project_name"] == "Test House" for p in all_after_restart)

        single_res = restarted_client.get(f"/api/projects/{created_id}")
        assert single_res.status_code == 200
        assert single_res.json()["project_name"] == "Test House"

        # 3. Edit project name -> verify persisted
        update_res = restarted_client.put(
            f"/api/projects/{created_id}",
            json={"project_name": "Test House Updated"},
        )
        assert update_res.status_code == 200
        assert update_res.json()["project_name"] == "Test House Updated"

        # 4. Delete project -> verify removed
        delete_res = restarted_client.delete(f"/api/projects/{created_id}")
        assert delete_res.status_code == 200
        assert delete_res.json()["deleted"] is True

        missing_res = restarted_client.get(f"/api/projects/{created_id}")
        assert missing_res.status_code == 404
        remaining = restarted_client.get("/api/projects").json()
        assert len(remaining) == initial_count
        assert all(p["id"] != created_id for p in remaining)


def test_projects_validation_and_missing_record(monkeypatch, tmp_path):
    db_file = tmp_path / "validation.db"
    monkeypatch.setenv("BUILDWISE_DB_PATH", str(db_file))
    with TestClient(app) as client:
        bad_res = client.post(
            "/api/projects",
            json={
                "project_name": "   ",
                "building_type": "Residential Building",
                "location": "Vijayawada",
                "construction_area": -100,
                "number_of_floors": 0,
                "available_budget": 500000,
            },
        )
        assert bad_res.status_code == 422

        not_found_put = client.put("/api/projects/99999", json={"project_name": "Missing"})
        assert not_found_put.status_code == 404

        not_found_del = client.delete("/api/projects/99999")
        assert not_found_del.status_code == 404


def test_safe_migration_preserves_existing_rows(tmp_path):
    db_file = tmp_path / "existing.db"
    conn = sqlite3.connect(str(db_file))
    conn.execute(
        """
        CREATE TABLE projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_name TEXT NOT NULL,
            building_type TEXT NOT NULL,
            location TEXT NOT NULL,
            construction_area REAL NOT NULL,
            number_of_floors INTEGER NOT NULL,
            available_budget REAL NOT NULL,
            base_cost REAL NOT NULL,
            estimated_total_cost REAL NOT NULL,
            budget_status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
        """
    )
    conn.execute(
        """
        INSERT INTO projects (
            project_name, building_type, location, construction_area,
            number_of_floors, available_budget, base_cost, estimated_total_cost,
            budget_status, created_at, updated_at
        ) VALUES (
            'Existing User Project', 'Residential Building', 'Hyderabad, Telangana',
            1500, 1, 4000000, 2916000, 3615840, 'Within Budget',
            '2026-01-01T00:00:00+00:00', '2026-01-01T00:00:00+00:00'
        );
        """
    )
    conn.commit()
    conn.close()

    init_db(db_file)

    verify_conn = sqlite3.connect(str(db_file))
    rows = verify_conn.execute("SELECT project_name, status, progress FROM projects").fetchall()
    verify_conn.close()

    assert len(rows) == 1
    assert rows[0][0] == "Existing User Project"
    assert rows[0][1] == "Active"
    assert rows[0][2] == 15
