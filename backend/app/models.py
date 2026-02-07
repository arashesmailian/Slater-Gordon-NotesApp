from pydantic import BaseModel, Field
from typing import Optional


class Task(BaseModel):
    id: int
    title: str = Field(..., min_length=1, description="Task title is required")
    completed: bool = False


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, description="Task title is required")


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1)
    completed: Optional[bool] = None
