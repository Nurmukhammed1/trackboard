import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';

import { NotificationStore } from '../../../core/notifications/notification-store';
import { Task, TaskList } from '../../../shared/models/task.model';
import { TasksApi } from './tasks-api';
import { TasksStore } from './tasks-store';

const lists: TaskList[] = [
  { id: 'backend', name: 'Backend', color: '#000' },
  { id: 'frontend', name: 'Frontend', color: '#fff' },
];

const tasks: Task[] = [
  {
    id: '1',
    title: 'API',
    listId: 'backend',
    status: 'todo',
    priority: 'low',
    dueDate: null,
    createdAt: '2026-12-01',
  },
  {
    id: '2',
    title: 'Auth',
    listId: 'backend',
    status: 'todo',
    priority: 'urgent',
    dueDate: null,
    createdAt: '2026-12-02',
  },
  {
    id: '3',
    title: 'UI',
    listId: 'frontend',
    status: 'done',
    priority: 'high',
    dueDate: null,
    createdAt: '2026-12-03',
  },
];

describe('TasksStore', () => {
  let store: TasksStore;
  let api: {
    getTasks: () => Observable<Task[]>;
    getLists: () => Observable<TaskList[]>;
    create: (task: Omit<Task, 'id'>) => Observable<Task>;
    update: (id: string, changes: Partial<Task>) => Observable<Task>;
    delete: (id: string) => Observable<void>;
  };
  let notify: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    api = {
      getTasks: () => of(tasks),
      getLists: () => of(lists),
      create: (task) => of({ ...task, id: '99' }),
      update: (id, changes) => of({ ...tasks.find((t) => t.id === id)!, ...changes }),
      delete: () => of(undefined),
    };
    notify = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        TasksStore,
        { provide: TasksApi, useValue: api }, // DI makes it easy to replace the real API with a fake
        { provide: NotificationStore, useValue: { notify } },
      ],
    });
    store = TestBed.inject(TasksStore);
  });

  it('starts idle and moves to success after loading', () => {
    expect(store.status()).toBe('idle');
    store.load();
    expect(store.status()).toBe('success');
    expect(store.tasks().length).toBe(3);
  });

  it('moves to error when the API fails', () => {
    api.getTasks = () => throwError(() => new Error('Network error'));
    store.load();
    expect(store.status()).toBe('error');
    expect(store.error()).toContain('Could not load tasks');
  });

  it('groups visible tasks by status and sorts them by priority', () => {
    store.load();
    const [todo, inProgress, done] = store.groups();
    expect(todo.tasks.map((t) => t.title)).toEqual(['Auth', 'API']); // urgent before low
    expect(inProgress.tasks).toEqual([]);
    expect(done.tasks.map((t) => t.title)).toEqual(['UI']);
  });

  it('filters tasks by the selected list', () => {
    store.load();
    store.selectList('frontend');
    expect(store.visibleTasks().map((t) => t.id)).toEqual(['3']);
    expect(store.selectedList()?.name).toBe('Frontend');
  });

  it('adds a created task and sends a notification', () => {
    store.load();
    store.create({
      title: 'New',
      listId: 'backend',
      status: 'todo',
      priority: 'normal',
      dueDate: null,
    });
    expect(store.tasks().some((t) => t.id === '99')).toBe(true);
    expect(notify).toHaveBeenCalledWith('task-created', 'Task "New" was created in Backend');
  });

  it('notifies when a task is completed', () => {
    store.load();
    store.changeStatus(tasks[0], 'done');
    expect(store.tasks().find((t) => t.id === '1')?.status).toBe('done');
    expect(notify).toHaveBeenCalledWith('task-completed', 'Task "API" was completed');
  });

  it('keeps the data and shows an error when deleting fails', () => {
    store.load();
    api.delete = () => throwError(() => new Error('500'));
    store.remove(tasks[0]);
    expect(store.tasks().length).toBe(3);
    expect(store.error()).toBe('Could not delete the task.');
    expect(notify).not.toHaveBeenCalled();
  });
});
