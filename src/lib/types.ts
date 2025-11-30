import type { Timestamp } from 'firebase/firestore';

export const TaskPriorities = ['Low', 'Medium', 'High'] as const;
export type TaskPriority = (typeof TaskPriorities)[number];

export const TaskStatuses = ['Pending', 'In Progress', 'Completed'] as const;
export type TaskStatus = (typeof TaskStatuses)[number];

export interface Task {
  id: string;
  title: string;
  description: string;
  deadline: Timestamp | null;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: Timestamp;
}

export interface SerializableTask {
  id: string;
  title: string;
  description: string;
  deadline: string | null; // Changed to string
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string; // Changed to string
}
