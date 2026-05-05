import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [NgClass],
  template: `
    <div class="modal-overlay" (click)="closeModal.emit()">
      <div class="modal-box" [ngClass]="'modal-' + size" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3 class="modal-title">{{ title }}</h3>
          <button class="modal-close" (click)="closeModal.emit()">&#x2715;</button>
        </div>
        <div class="modal-body">
          <ng-content></ng-content>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.45);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .modal-box {
      background: var(--notion-bg);
      border-radius: 14px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      padding: 24px;
      box-shadow: var(--notion-shadow-lg);
    }
    .modal-sm  { max-width: 380px; }
    .modal-md  { max-width: 480px; }
    .modal-lg  { max-width: 600px; }
    .modal-xl  { max-width: 800px; }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .modal-title {
      font-size: 18px;
      font-weight: 600;
      color: var(--notion-text-primary);
      margin: 0;
    }
    .modal-close {
      border: none;
      background: transparent;
      font-size: 16px;
      cursor: pointer;
      color: var(--notion-text-secondary);
      padding: 4px 8px;
      border-radius: var(--notion-radius);
      line-height: 1;
    }
    .modal-close:hover { background: var(--notion-bg-hover); }
  `],
})
export class ModalComponent {
  @Input() title = '';
  @Input() size: 'sm' | 'md' | 'lg' | 'xl' = 'md';
  @Output() closeModal = new EventEmitter<void>();
}
