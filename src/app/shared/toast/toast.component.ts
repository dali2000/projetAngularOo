import { Component, inject } from '@angular/core';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div class="toast-container">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="'toast-' + toast.type" (click)="toastService.remove(toast.id)">
          <span class="toast-icon">{{ icons[toast.type] }}</span>
          <span class="toast-message">{{ toast.message }}</span>
          <button class="toast-close" (click)="toastService.remove(toast.id)">✕</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 260px;
      max-width: 380px;
      padding: 12px 16px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 500;
      box-shadow: 0 4px 16px rgba(0,0,0,0.15);
      cursor: pointer;
      animation: slideIn .25s ease;
      color: #fff;
    }
    @keyframes slideIn {
      from { opacity: 0; transform: translateX(40px); }
      to   { opacity: 1; transform: translateX(0); }
    }
    .toast-success { background: #10b981; }
    .toast-error   { background: #ef4444; }
    .toast-info    { background: #3b82f6; }
    .toast-icon    { font-size: 16px; flex-shrink: 0; }
    .toast-message { flex: 1; }
    .toast-close {
      background: transparent;
      border: none;
      color: rgba(255,255,255,0.8);
      font-size: 13px;
      cursor: pointer;
      padding: 0;
      line-height: 1;
      flex-shrink: 0;
    }
    .toast-close:hover { color: #fff; }
  `],
})
export class ToastComponent {
  readonly toastService = inject(ToastService);
  readonly icons: Record<string, string> = {
    success: '✓',
    error:   '✕',
    info:    'ℹ',
  };
}
