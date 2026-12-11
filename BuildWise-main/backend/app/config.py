"""Application configuration loaded securely from backend/.env."""

from dataclasses import dataclass
from pathlib import Path
import os

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BACKEND_DIR / ".env"
DEFAULT_DB_PATH = BACKEND_DIR / "buildwise.db"
DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b"
PLACEHOLDER_KEY = "your_groq_api_key_here"


@dataclass(frozen=True)
class Settings:
    """Runtime settings for the BuildWise backend service."""

    groq_api_key: str
    groq_model: str
    allowed_origins: list[str]
    db_path: Path

    @property
    def is_groq_configured(self) -> bool:
        key = self.groq_api_key.strip()
        return bool(key) and key != PLACEHOLDER_KEY


def get_settings() -> Settings:
    """Load settings from backend/.env and environment variables."""
    if ENV_PATH.exists():
        load_dotenv(dotenv_path=ENV_PATH, override=False)

    api_key = os.getenv("GROQ_API_KEY", "").strip()
    model = os.getenv("GROQ_MODEL", DEFAULT_GROQ_MODEL).strip() or DEFAULT_GROQ_MODEL
    origins_raw = os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    )
    allowed_origins = [origin.strip() for origin in origins_raw.split(",") if origin.strip()]

    db_env = os.getenv("BUILDWISE_DB_PATH", "").strip()
    db_path = Path(db_env) if db_env else DEFAULT_DB_PATH

    return Settings(
        groq_api_key=api_key,
        groq_model=model,
        allowed_origins=allowed_origins,
        db_path=db_path,
    )
