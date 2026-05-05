import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Task, TaskStatus } from '../models/task.model';

const API       = 'https://dailyfix-d2d9.onrender.com/api';
const CACHE_KEY = 'dailyfix_tasks';

function normalize(t: any): Task {
  return {
    ...t,
    id:        t.id?.toString() ?? t._id?.toString() ?? crypto.randomUUID(),
    status:    t.status || (t.completed ? 'done' : 'todo'),
    priority:  t.priority  || 'medium',
    dueDate:   t.dueDate   ? new Date(t.dueDate)   : undefined,
    reminder:  t.reminder  ? new Date(t.reminder)  : undefined,
    createdAt: t.createdAt ? new Date(t.createdAt) : new Date(),
    updatedAt: t.updatedAt ? new Date(t.updatedAt) : new Date(),
  };
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly cached  = this.loadCache();
  private tasks$           = new BehaviorSubject<Task[]>(this.cached);
  private loading$         = new BehaviorSubject<boolean>(this.cached.length === 0);

  constructor(private http: HttpClient) {
    this.fetchAll();
  }

  getTasks():   Observable<Task[]>    { return this.tasks$.asObservable();   }
  getLoading(): Observable<boolean>   { return this.loading$.asObservable(); }

  addTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Observable<Task> {
    return this.http.post<Task>(`${API}/tasks`, task).pipe(
      tap(() => this.fetchAll())
    );
  }

  updateTask(id: string, task: Partial<Task>): Observable<Task> {
    const optimistic = this.tasks$.value.map(t =>
      t.id === id ? normalize({ ...t, ...task, id }) : t
    );
    this.tasks$.next(optimistic);
    this.saveCache(optimistic);

    return this.http.put<Task>(`${API}/tasks/${id}`, task).pipe(
      tap(() => this.fetchAll())
    );
  }

  updateTaskStatus(id: string, status: TaskStatus): Observable<Task> {
    const optimistic = this.tasks$.value.map(t =>
      t.id === id ? { ...t, status } : t
    );
    this.tasks$.next(optimistic);
    this.saveCache(optimistic);

    return this.http.put<Task>(`${API}/tasks/${id}`, { status }).pipe(
      tap(() => this.fetchAll())
    );
  }

  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`${API}/tasks/${id}`).pipe(
      tap(() => {
        const list = this.tasks$.value.filter(t => t.id !== id);
        this.tasks$.next(list);
        this.saveCache(list);
      })
    );
  }

  private fetchAll(): void {
    this.http.get<any>(`${API}/tasks`).subscribe({
      next: res => {
        const raw: any[] = Array.isArray(res) ? res : (res?.tasks ?? res?.data ?? []);
        const tasks = raw.map(normalize);
        this.tasks$.next(tasks);
        this.saveCache(tasks);
        this.loading$.next(false);
      },
      error: () => this.loading$.next(false),
    });
  }

  private saveCache(tasks: Task[]): void {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(tasks)); } catch {}
  }

  private loadCache(): Task[] {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      return raw ? (JSON.parse(raw) as any[]).map(normalize) : [];
    } catch { return []; }
  }
}
