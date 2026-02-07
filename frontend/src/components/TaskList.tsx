import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Trash2 } from 'lucide-react';
import type { Task } from '@/types/task';

interface TaskListProps {
  tasks: Task[];
  onToggleComplete: (id: number) => void;
  onDelete: (id: number) => void;
  filter: 'all' | 'active' | 'completed';
}

const TaskList: React.FC<TaskListProps> = ({ tasks, onToggleComplete, onDelete, filter }) => {
  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true; // 'all'
  });

  if (filteredTasks.length === 0) {
    return (
      <Card className="mt-6">
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground italic">
            No tasks found. Add a new task to get started!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mt-6 space-y-3">
      {filteredTasks.map(task => (
        <Card
          key={task.id}
          className={`transition-all hover:shadow-md ${
            task.completed ? 'opacity-70' : ''
          }`}
        >
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center space-x-3 flex-1">
              <Checkbox
                checked={task.completed}
                onCheckedChange={() => onToggleComplete(task.id)}
                className="h-5 w-5 data-[state=checked]:bg-primary"
              />
              <span
                className={`text-base flex-1 ${
                  task.completed
                    ? 'line-through text-muted-foreground'
                    : 'text-foreground'
                }`}
              >
                {task.title}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(task.id)}
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default TaskList;
