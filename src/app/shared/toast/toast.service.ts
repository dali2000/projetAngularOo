import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  readonly toasts = signal<Toast[]>([]);

  success(message: string) { this.show(message, 'success'); }
  error(message: string)   { this.show(message, 'error');   }
  info(message: string)    { this.show(message, 'info');    }

  remove(id: number) {
    this.toasts.update(list => list.filter(t => t.id !== id));
  }

  private show(message: string, type: Toast['type'], duration = 3500) {
    const id = ++this.nextId;
    this.toasts.update(list => [...list, { id, message, type }]);
    setTimeout(() => this.remove(id), duration);
  }
}
