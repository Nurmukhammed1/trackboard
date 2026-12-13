import { Component, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { NewTask, TaskPriority } from '../../data-access/task.model';

/**
 * PRESENTATIONAL component: knows nothing about the API or the store.
 * It only validates input and emits a `create` event to its parent.
 */
@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.scss',
})
export class TaskForm {
  readonly create = output<NewTask>();

  protected readonly priorities: TaskPriority[] = ['low', 'medium', 'high'];

  protected readonly form = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    priority: new FormControl<TaskPriority>('medium', { nonNullable: true }),
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.create.emit(this.form.getRawValue());
    this.form.reset();
  }
}
