import axios from 'axios';
import type { Task, TaskCreate, TaskUpdate } from '@/types/task';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const taskService = {
  getAll: async (): Promise<Task[]> => {
    const response = await api.get<Task[]>('/tasks');
    return response.data;
  },

  create: async (title: string): Promise<Task> => {
    const response = await api.post<Task>('/tasks', { title } as TaskCreate);
    return response.data;
  },

  update: async (id: number, updates: TaskUpdate): Promise<Task> => {
    const response = await api.put<Task>(`/tasks/${id}`, updates);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};
