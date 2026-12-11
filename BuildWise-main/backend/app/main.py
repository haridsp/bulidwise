"""FastAPI entrypoint for the BuildWise Generative AI and SQLite3 backend."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import init_db
from app.routers.projects import router as projects_router
from app.schemas import ChatRequest, ChatResponse
from app.services.groq_service import generate_chat_reply

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize SQLite3 schema and safe initial migration on server startup."""
    init_db(get_settings().db_path)
    yield


app = FastAPI(
    title="BuildWise Generative AI Backend",
    description="Python FastAPI + SQLite3 + Groq LLM backend for the BuildWise construction planning platform.",
    version="1.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projects_router)


@app.get("/api/health")
def health_check():
    """Report backend readiness, SQLite3 path presence, and Groq configuration status."""
    current_settings = get_settings()
    return {
        "status": "ok",
        "model": current_settings.groq_model,
        "groq_configured": current_settings.is_groq_configured,
        "database_ready": current_settings.db_path.exists(),
    }


@app.post("/api/chat", response_model=ChatResponse)
def chat_endpoint(payload: ChatRequest):
    """Forward user prompt, conversation history, and optional project context to Groq."""
    clean_message = payload.message.strip()
    if not clean_message:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message cannot be empty.",
        )

    current_settings = get_settings()
    reply, used_model = generate_chat_reply(
        message=clean_message,
        history=payload.history,
        project_context=payload.project_context,
        settings=current_settings,
    )
    return ChatResponse(reply=reply, model=used_model)
