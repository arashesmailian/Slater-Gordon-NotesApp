from typing import Dict, List
from app.models import Task, TaskUpdate

# In-memory storage
tasks_db: Dict[int, Task] = {}
next_id: int = 1


def get_all_tasks() -> List[Task]:
    """Get all tasks."""
    return list(tasks_db.values())


def create_task(task: Task) -> Task:
    """Create a new task."""
    global next_id
    task.id = next_id
    next_id += 1
    tasks_db[task.id] = task
    return task


def update_task(task_id: int, task_update: TaskUpdate) -> Task | None:
    """Update an existing task."""
    if task_id not in tasks_db:
        return None

    task = tasks_db[task_id]
    update_data = task_update.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(task, field, value)

    tasks_db[task_id] = task
    return task


def delete_task(task_id: int) -> bool:
    """Delete a task."""
    if task_id in tasks_db:
        del tasks_db[task_id]
        return True
    return False
