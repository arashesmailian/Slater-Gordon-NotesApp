from fastapi import APIRouter, HTTPException, status
from typing import List
from app.models import Task, TaskCreate, TaskUpdate
from app.database import (
    get_all_tasks,
    create_task,
    update_task,
    delete_task,
)

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=List[Task], status_code=status.HTTP_200_OK)
async def list_tasks():
    """List all tasks."""
    return get_all_tasks()


@router.post("", response_model=Task, status_code=status.HTTP_201_CREATED)
async def create_new_task(task: TaskCreate):
    """Create a new task."""
    new_task = Task(
        id=0,  # Will be set by create_task
        title=task.title,
        completed=False,
    )
    return create_task(new_task)


@router.put("/{task_id}", response_model=Task, status_code=status.HTTP_200_OK)
async def update_existing_task(task_id: int, task_update: TaskUpdate):
    """Update an existing task."""
    if not task_update.model_dump(exclude_unset=True):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one field must be provided for update",
        )
    
    updated_task = update_task(task_id, task_update)
    if updated_task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with id {task_id} not found",
        )
    
    return updated_task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_existing_task(task_id: int):
    """Delete a task."""
    if not delete_task(task_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with id {task_id} not found",
        )
