import { Task, TaskList } from '../../../shared/models/task.model';
import { byStatus, progressByList, summarize, upcoming } from './dashboard-stats';

const task = (overrides: Partial<Task>): Task => ({
  id: '1',
  title: 'Task',
  listId: 'backend',
  status: 'todo',
  priority: 'normal',
  dueDate: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  ...overrides,
});

const lists: TaskList[] = [
  { id: 'backend', name: 'Backend', color: '#000' },
  { id: 'frontend', name: 'Frontend', color: '#fff' },
];

describe('dashboard-stats', () => {
  const today = '2026-12-14';
  const tasks = [
    task({ id: '1', status: 'done', dueDate: '2026-12-01' }),
    task({ id: '2', status: 'in-progress', dueDate: '2026-12-10' }), // overdue
    task({ id: '3', status: 'todo', dueDate: '2026-12-20', listId: 'frontend' }),
    task({ id: '4', status: 'todo', dueDate: null, listId: 'frontend' }),
  ];

  it('summarize counts totals, overdue tasks and completion rate', () => {
    expect(summarize(tasks, today)).toEqual({
      total: 4,
      completed: 1,
      inProgress: 1,
      overdue: 1,
      completionRate: 25,
    });
  });

  it('summarize handles an empty list', () => {
    expect(summarize([], today).completionRate).toBe(0);
  });

  it('byStatus returns one chart item per status', () => {
    expect(byStatus(tasks).map((item) => item.value)).toEqual([2, 1, 1]);
  });

  it('progressByList returns done/total per list', () => {
    expect(progressByList(tasks, lists).map((i) => [i.label, i.value, i.total])).toEqual([
      ['Backend', 1, 2],
      ['Frontend', 0, 2],
    ]);
  });

  it('upcoming returns open tasks with due dates, closest first', () => {
    expect(upcoming(tasks, 5).map((t) => t.id)).toEqual(['2', '3']);
  });
});
