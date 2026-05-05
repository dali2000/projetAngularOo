export type TaskStatus   = 'todo' | 'in-progress' | 'in-review' | 'done';
export type TaskPriority = 'highest' | 'high' | 'medium' | 'low' | 'lowest';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  completed: boolean;
  assignee?: string;
  storyPoints?: number;
  labels?: string[];
  dueDate?: Date;
  reminder?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskForm {
  id?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee?: string;
  storyPoints?: number;
  labelsInput?: string;
  dueDate?: string;
}
