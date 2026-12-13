import { Component, ElementRef, effect, input, output, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import {
  NewTask,
  TASK_PRIORITIES,
  TASK_PRIORITY_META,
  TaskList,
  TaskPriority,
  TaskStatus,
} from '../../../../shared/models/task.model';
import { Icon } from '../../../../shared/ui/icon/icon';

/**
 * PRESENTATIONAL: the "+ Add task" row at the bottom of a status group (ClickUp-style inline creation).
 * Validates the input and emits `create`; saving is done by the store.
 */
@Component({
  selector: 'app-task-create-row',
  imports: [ReactiveFormsModule, Icon],
  templateUrl: './task-create-row.html',
  styleUrl: './task-create-row.scss',
})
export class TaskCreateRow {
  readonly status = input.required<TaskStatus>();
  readonly lists = input.required<TaskList[]>();
  /** The list of the current view; null means "Everything", where the user picks a list. */
  readonly listId = input<string | null>(null);

  readonly create = output<NewTask>();

  protected readonly open = signal(false);
  protected readonly priorities = TASK_PRIORITIES;
  protected readonly priorityMeta = TASK_PRIORITY_META;

  protected readonly form = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    listId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    priority: new FormControl<TaskPriority>('normal', { nonNullable: true }),
    dueDate: new FormControl('', { nonNullable: true }),
  });

  private readonly titleInput = viewChild<ElementRef<HTMLInputElement>>('titleInput');

  constructor() {
    // Focus the title field as soon as the row is opened.
    effect(() => this.titleInput()?.nativeElement.focus());
  }

  protected start(): void {
    this.form.reset({
      title: '',
      listId: this.listId() ?? this.lists()[0]?.id ?? '',
      priority: 'normal',
      dueDate: '',
    });
    this.open.set(true);
  }

  protected cancel(): void {
    this.open.set(false);
  }

  protected submit(): void {
    const value = this.form.getRawValue();
    const title = value.title.trim();
    if (!title || this.form.invalid) {
      return;
    }
    this.create.emit({
      title,
      listId: value.listId,
      status: this.status(),
      priority: value.priority,
      dueDate: value.dueDate || null,
    });
    // Keep the row open for quick entry of the next task.
    this.form.controls.title.reset('');
    this.titleInput()?.nativeElement.focus();
  }
}
