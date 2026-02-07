from pydantic import BaseModel, Field


class TaskForAI(BaseModel):
    """Task shape sent from frontend for AI context."""
    id: int
    title: str
    completed: bool


class SummarizeRequest(BaseModel):
    tasks: list[TaskForAI] = Field(..., description="Tasks to summarize")


class SummarizeResponse(BaseModel):
    summary: str


class ChatRequest(BaseModel):
    tasks: list[TaskForAI] = Field(..., description="Current tasks for context")
    message: str = Field(..., min_length=1, description="User message")


class ChatResponse(BaseModel):
    reply: str
