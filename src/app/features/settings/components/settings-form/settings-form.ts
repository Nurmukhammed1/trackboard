import { Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import {
  NOTIFICATION_TYPES,
  NOTIFICATION_TYPE_LABELS,
} from '../../../../shared/models/notification.model';
import { User, UserChanges } from '../../../../shared/models/user.model';

/**
 * PRESENTATIONAL: profile and notification preferences form.
 * Receives the user, emits `save` with the changes. Knows nothing about HTTP or stores.
 */
@Component({
  selector: 'app-settings-form',
  imports: [ReactiveFormsModule],
  templateUrl: './settings-form.html',
  styleUrl: './settings-form.scss',
})
export class SettingsForm {
  readonly user = input.required<User>();
  readonly saving = input(false);

  readonly save = output<UserChanges>();
  readonly edited = output<void>();

  protected readonly notificationTypes = NOTIFICATION_TYPES;
  protected readonly notificationLabels = NOTIFICATION_TYPE_LABELS;

  protected readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    role: new FormControl('', { nonNullable: true }),
    notifications: new FormGroup({
      'task-created': new FormControl(true, { nonNullable: true }),
      'task-completed': new FormControl(true, { nonNullable: true }),
      'task-deleted': new FormControl(true, { nonNullable: true }),
    }),
  });

  constructor() {
    // Fill the form whenever the user (input) changes, e.g. after a successful save.
    effect(() => {
      const user = this.user();
      this.form.reset({
        name: user.name,
        email: user.email,
        role: user.role,
        notifications: user.settings.notifications,
      });
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, email, role, notifications } = this.form.getRawValue();
    this.save.emit({
      name: name.trim(),
      email: email.trim(),
      role: role.trim(),
      settings: { notifications },
    });
  }
}
