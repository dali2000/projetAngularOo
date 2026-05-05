import { Component, inject } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { TaskService } from '../services/task.service';
import { Task, TaskStatus, TaskPriority, TaskForm } from '../models/task.model';
import { ToastService } from '../shared/toast/toast.service';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, NgClass, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private taskService = inject(TaskService);
  private router      = inject(Router);
  private toast       = inject(ToastService);

  tasks: Task[]         = [];
  filteredTasks: Task[] = [];
  isLoading  = false;
  apiError   = '';

  viewMode: 'kanban' | 'list' = 'kanban';
  showAddForm  = false;
  searchQuery  = '';
  filter       = 'all';
  priorityFilter = 'all';
  draggedTask: Task | null = null;

  form: TaskForm = this.emptyForm();

  readonly statusColumns: { id: TaskStatus; label: string; color: string }[] = [
    { id: 'todo',        label: 'To Do',       color: '#6b7280' },
    { id: 'in-progress', label: 'In Progress',  color: '#3b82f6' },
    { id: 'in-review',   label: 'In Review',    color: '#f59e0b' },
    { id: 'done',        label: 'Done',         color: '#10b981' },
  ];

  readonly priorityOptions: { value: TaskPriority; label: string }[] = [
    { value: 'highest', label: 'Highest' },
    { value: 'high',    label: 'High'    },
    { value: 'medium',  label: 'Medium'  },
    { value: 'low',     label: 'Low'     },
    { value: 'lowest',  label: 'Lowest'  },
  ];

  private readonly statusMap  = new Map(this.statusColumns.map(c  => [c.id,    c]));
  private readonly priorityMap = new Map(this.priorityOptions.map(p => [p.value, p]));

  get modalTitle() { return this.form.id ? 'Edit Task' : 'Create Task'; }

  constructor() {
    this.taskService.getTasks()
      .pipe(takeUntilDestroyed())
      .subscribe(tasks => {
        this.tasks = tasks;
        this.applyFilters();
      });

    this.taskService.getLoading()
      .pipe(takeUntilDestroyed())
      .subscribe(loading => this.isLoading = loading);
  }

  applyFilters() {
    let result = [...this.tasks];
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q) ||
        t.assignee?.toLowerCase().includes(q)
      );
    }
    if (this.filter         !== 'all') result = result.filter(t => t.status   === this.filter);
    if (this.priorityFilter !== 'all') result = result.filter(t => t.priority === this.priorityFilter);
    this.filteredTasks = result;
  }

  getTasksForStatus(status: TaskStatus) {
    return this.filteredTasks.filter(t => t.status === status);
  }

  openCreateForm() {
    this.form = this.emptyForm();
    this.showAddForm = true;
  }

  editTask(task: Task) {
    this.form = {
      id:          task.id,
      title:       task.title,
      description: task.description,
      status:      task.status,
      priority:    task.priority,
      assignee:    task.assignee,
      storyPoints: task.storyPoints,
      labelsInput: task.labels?.join(', ') ?? '',
      dueDate:     task.dueDate ? task.dueDate.toISOString().split('T')[0] : undefined,
    };
    this.showAddForm = true;
  }

  closeTaskModal() {
    this.showAddForm = false;
    this.form = this.emptyForm();
  }

  saveTask() {
    if (!this.form.title?.trim()) return;

    const payload = {
      title:       this.form.title,
      description: this.form.description,
      status:      this.form.status,
      priority:    this.form.priority,
      assignee:    this.form.assignee,
      storyPoints: this.form.storyPoints,
      dueDate:     this.form.dueDate ? new Date(this.form.dueDate) : undefined,
      completed:   this.form.status === 'done',
      labels:      this.form.labelsInput
        ? this.form.labelsInput.split(',').map(l => l.trim()).filter(Boolean)
        : [],
    };

    const id = this.form.id;
    this.closeTaskModal();

    if (id) {
      this.taskService.updateTask(id, payload).subscribe({
        next:  () => this.toast.success('Task updated successfully'),
        error: () => this.toast.error('Failed to update task'),
      });
    } else {
      this.taskService.addTask(payload as any).subscribe({
        next:  () => this.toast.success('Task created successfully'),
        error: () => this.toast.error('Failed to create task'),
      });
    }
  }

  deleteTask(task: Task) {
    if (!confirm('Delete "' + task.title + '"?')) return;
    this.taskService.deleteTask(task.id).subscribe({
      next:  () => this.toast.success('Task deleted'),
      error: () => this.toast.error('Failed to delete task'),
    });
  }

  onDragStart(task: Task)              { this.draggedTask = task; }
  onDragEnd()                          { this.draggedTask = null; }
  onDragOver(event: DragEvent)         { event.preventDefault(); }

  onDrop(event: DragEvent, status: TaskStatus) {
    event.preventDefault();
    if (!this.draggedTask || this.draggedTask.status === status) return;
    this.taskService.updateTaskStatus(this.draggedTask.id, status).subscribe();
    this.draggedTask = null;
  }

  getStatusColor(status: string): string { return this.statusMap.get(status as TaskStatus)?.color  ?? '#6b7280'; }
  getStatusLabel(status: string): string { return this.statusMap.get(status as TaskStatus)?.label  ?? status;    }
  getPriorityClass(priority: string): string { return 'priority-' + priority; }
  getPriorityLabel(priority: string): string { return this.priorityMap.get(priority as TaskPriority)?.label ?? priority; }

  navigateToCalendar() { this.router.navigate(['/calendar']); }

  private emptyForm(): TaskForm {
    return { title: '', description: '', status: 'todo', priority: 'medium', labelsInput: '' };
  }
}
