"""
AI routes – Gemini via google-generativeai SDK (key stays server-side).
Set GEMINI_API_KEY in the backend .env (or environment).
"""
import json
import os

import google.generativeai as genai
from fastapi import APIRouter, HTTPException, status
from fastapi.responses import StreamingResponse

from app.ai_models import (
    SummarizeRequest,
    SummarizeResponse,
    ChatRequest,
    ChatResponse,
)

router = APIRouter(prefix="/ai", tags=["ai"])

MODEL_NAME = "gemini-2.0-flash"


def _get_api_key() -> str:
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GEMINI_API_KEY is not configured on the server.",
        )
    return key


def _get_model():
    """Return a configured GenerativeModel with safety settings."""
    api_key = _get_api_key()
    genai.configure(api_key=api_key)
    safety_settings = [
        {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
        {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
        {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
        {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
    ]
    return genai.GenerativeModel(
        MODEL_NAME,
        safety_settings=safety_settings,
    )


def _parse_error(e: Exception) -> str:
    """Map SDK/exceptions to user-facing messages for quota, API key, timeout."""
    msg = str(e).lower()
    if "quota" in msg or "resource_exhausted" in msg or "429" in msg:
        return (
            "Gemini free-tier limit reached. Wait about 30 seconds and try again, "
            "or check your quota at https://ai.google.dev/gemini-api/docs/rate-limits"
        )
    if "api_key" in msg or ("invalid" in msg and "key" in msg) or "403" in msg:
        return "Invalid or missing Gemini API key. Check GEMINI_API_KEY in your backend .env"
    if "timeout" in msg or "deadline" in msg:
        return "Request timed out. Please try again."
    if "404" in msg or "not found" in msg:
        return "Gemini model not available. The API or model name may have changed."
    return str(e) or "An error occurred while calling Gemini."


def _build_chat_prompt(tasks: list, message: str) -> str:
    """Build prompt from task list and user message."""
    task_list = "\n".join(
        f"- {t.title} ({'Completed' if t.completed else 'Active'})"
        for t in tasks
    )
    return (
        f"You help with task management. Current tasks:\n\n{task_list}\n\n"
        f"User: {message}\n\nReply helpfully:"
    )


@router.post("/summarize", response_model=SummarizeResponse)
async def summarize_tasks(body: SummarizeRequest) -> SummarizeResponse:
    """Summarize the given tasks using Gemini."""
    task_list = "\n".join(
        f"- {t.title} ({'Completed' if t.completed else 'Active'})"
        for t in body.tasks
    )
    prompt = f"Briefly summarize these tasks:\n\n{task_list}\n\nSummary:"
    try:
        model = _get_model()
        response = model.generate_content(prompt)
        text = response.text if response.text else "No response."
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=_parse_error(e),
        )
    return SummarizeResponse(summary=text)


@router.post("/chat", response_model=ChatResponse)
async def chat_about_tasks(body: ChatRequest) -> ChatResponse:
    """Reply to the user's message in the context of their tasks (non-streaming)."""
    prompt = _build_chat_prompt(body.tasks, body.message)
    try:
        model = _get_model()
        response = model.generate_content(prompt)
        reply = response.text if response.text else "No response."
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=_parse_error(e),
        )
    return ChatResponse(reply=reply)


@router.post("/chat/stream")
async def chat_about_tasks_stream(body: ChatRequest):
    """Stream chat reply as Server-Sent Events: data: {\"text\": \"...\"}, data: [DONE], or data: ERROR: msg."""
    prompt = _build_chat_prompt(body.tasks, body.message)

    def gen():
        try:
            model = _get_model()
            for chunk in model.generate_content(prompt, stream=True):
                if chunk.text:
                    yield f"data: {json.dumps({'text': chunk.text})}\n\n".encode("utf-8")
            yield b"data: [DONE]\n\n"
        except Exception as e:
            yield f"data: ERROR: {_parse_error(e)}\n\n".encode("utf-8")

    return StreamingResponse(
        gen(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive"},
    )
