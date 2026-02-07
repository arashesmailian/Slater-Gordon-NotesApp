import React, { useState, useEffect } from 'react';
import { taskService } from './services/api';
import TaskList from './components/TaskList';
import AddTask from './components/AddTask';
import FilterButtons from './components/FilterButtons';
import AIChat from './components/AIChat';
import DeleteConfirmDialog from './components/DeleteConfirmDialog';
import { Card, CardContent } from './components/ui/card';
import { Button } from './components/ui/button';
import { Bot } from 'lucide-react';
import type { Task } from './types/task';
import headerIcon from './assets/sticky-note_17576035.png';

type Filter = 'all' | 'active' | 'completed';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setIsLoading(true);
      const data = await taskService.getAll();
      setTasks(data);
    } catch (error) {
      console.error('Error loading tasks:', error);
      alert('Failed to load tasks. Make sure the backend is running on http://localhost:8000');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTask = async (title: string) => {
    const newTask = await taskService.create(title);
    setTasks([...tasks, newTask]);
  };

  const handleToggleComplete = async (id: number) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const updatedTask = await taskService.update(id, {
      completed: !task.completed,
    });
    setTasks(tasks.map(t => (t.id === id ? updatedTask : t)));
  };

  const handleDeleteClick = (id: number) => {
    const task = tasks.find(t => t.id === id) ?? null;
    setTaskToDelete(task);
  };

  const handleDeleteConfirm = async (id: number) => {
    await taskService.delete(id);
    setTasks(tasks.filter(t => t.id !== id));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Loading tasks...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-2 flex items-center justify-center gap-3 text-white drop-shadow-md">
            <img
              src={headerIcon}
              alt=""
              className="h-12 w-12 object-contain"
              aria-hidden
            />
            NotesApp
          </h1>
          <p className="text-white/95 text-lg font-medium drop-shadow-sm">
            Task Management with AI Assistant
          </p>
        </header>

        <div className="space-y-6">
          <AddTask onAdd={handleAddTask} />
          <FilterButtons filter={filter} onFilterChange={setFilter} />
          <TaskList
            tasks={tasks}
            onToggleComplete={handleToggleComplete}
            onDelete={handleDeleteClick}
            filter={filter}
          />
        </div>

        <Button
          className="fixed bottom-8 right-8 h-14 w-14 rounded-full shadow-lg hover:scale-110 transition-transform"
          onClick={() => setIsAIChatOpen(true)}
          size="icon"
          title="Open AI Assistant"
        >
          <Bot className="h-6 w-6" />
        </Button>

        <AIChat
          tasks={tasks}
          isOpen={isAIChatOpen}
          onClose={() => setIsAIChatOpen(false)}
        />

        <DeleteConfirmDialog
          task={taskToDelete}
          open={taskToDelete !== null}
          onOpenChange={(open) => !open && setTaskToDelete(null)}
          onConfirm={handleDeleteConfirm}
        />
      </div>
    </div>
  );
}

export default App;
