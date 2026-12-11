"""Groq Cloud LLM integration service using the official Groq Python SDK."""

from typing import Optional

from fastapi import HTTPException, status
from groq import (
    APIConnectionError,
    APIError,
    AuthenticationError,
    Groq,
    RateLimitError,
)

from app.config import Settings
from app.prompts import build_system_prompt
from app.schemas import ChatMessage, ProjectContext

MAX_HISTORY_MESSAGES = 16


def generate_chat_reply(
    *,
    message: str,
    history: list[ChatMessage],
    project_context: Optional[ProjectContext],
    settings: Settings,
    client: Optional[Groq] = None,
) -> tuple[str, str]:
    """Send conversation messages to the Groq LLM and return (reply_text, model_name)."""
    if client is None:
        if not settings.is_groq_configured:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=(
                    "Groq API key is not configured. Add your GROQ_API_KEY to "
                    "backend/.env and restart the Python backend server."
                ),
            )
        client = Groq(api_key=settings.groq_api_key)

    system_prompt = build_system_prompt(project_context)
    trimmed_history = history[-MAX_HISTORY_MESSAGES:]

    messages = [{"role": "system", "content": system_prompt}]
    for item in trimmed_history:
        messages.append({"role": item.role, "content": item.content})
    messages.append({"role": "user", "content": message})

    try:
        completion = client.chat.completions.create(
            model=settings.groq_model,
            messages=messages,
            temperature=0.4,
            max_completion_tokens=1024,
        )
    except AuthenticationError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Groq API key. Check GROQ_API_KEY in backend/.env.",
        ) from exc
    except RateLimitError as exc:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Groq API rate limit reached. Please wait a moment and try again.",
        ) from exc
    except APIConnectionError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to reach Groq Cloud API. Check your internet connection.",
        ) from exc
    except APIError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Groq API returned an error: {getattr(exc, 'message', str(exc))}",
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected error communicating with Groq LLM: {exc}",
        ) from exc

    choices = getattr(completion, "choices", None) or []
    reply_text = ""
    if choices and getattr(choices[0], "message", None):
        reply_text = (choices[0].message.content or "").strip()

    if not reply_text:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Groq LLM returned an empty response. Please try again.",
        )

    used_model = getattr(completion, "model", None) or settings.groq_model
    return reply_text, used_model
