# Technical Report: Modular Frontend Architecture of *trackboard*

**Assignment 1: Design and Implementation of a Modular Frontend Application Architecture**
**Technology:** Angular 22, TypeScript 6, signals, RxJS, json-server (mock REST API)

---

## 1. Introduction

*trackboard* is a single-page web application for project and task management. Its interface follows
ClickUp: tasks are organised into lists by area of work (Backend, Frontend, Design, QA, DevOps),
and inside a list they are grouped by status (To do, In progress, Complete).

The goal of this assignment was not the feature set itself but the **architecture**: a frontend that is
modular, scalable and easy to maintain, where functional modules can be developed independently and
dependencies between components are kept to a minimum.

This report analyses the requirements, then describes the architecture, the patterns used, how state
and asynchronous operations are managed, and the scalability and maintainability risks. It ends with a
comparison against an alternative architecture (NgRx Store) and a justification of the decisions made.

## 2. Analysis of functional requirements

The problem statement lists the typical modules of a project-management application. Each one became an
independent feature module:

| Required module | Feature | What it does |
|---|---|---|
| User authentication and profile management | `auth`, `settings` | Registration (unique email, password confirmation) and login with validation and error states; session kept across reloads; editing the profile (name, email, role) |
| Dashboard and analytics | `dashboard` | Key numbers: total, completed, in progress, overdue tasks, completion rate |
| Project or task management | `tasks` | Lists (Backend, Frontend, ...), tasks grouped by status, inline creation, changing status, deleting |
| Data visualization | `dashboard` + `shared/ui` | Donut chart (tasks by status), bar charts (progress by list, open tasks by priority) |
| Notifications and user settings | `notifications`, `settings` | Inbox with read/unread state; preferences that decide which events create notifications |

Non-functional requirements derived from the assignment:

1. **Independent development of modules.** A feature must not depend on another feature.
2. **Minimal coupling.** Components must depend on abstractions (services injected through DI), not on each other.
3. **Separation of concerns.** UI, business logic and data access must be in different classes.
4. **Predictable state.** Every state change must happen in one known place.
5. **Asynchronous data.** Data comes from a REST API; loading, success and error must be visible to the user.

## 3. Architectural design

### 3.1 Layers

The source code is divided into three layers with strict import rules (see `docs/ARCHITECTURE.md`,
diagram 1):

* **`core/`** holds the app-wide singletons: the user session (`AuthStore`), the notification center
  (`NotificationStore`), route guards, HTTP interceptors and the layout (`Shell`, `Sidebar`).
  Everything here is `providedIn: 'root'`, so there is exactly one instance for the whole application.
* **`shared/`** holds reusable code that knows nothing about the application: domain models and
  types (`Task`, `User`, `AppNotification`, `LoadStatus`) and generic presentational components
  (`Icon`, `LoadingSpinner`, `ErrorMessage`, `DonutChart`, `BarChart`).
* **`features/`** holds the functional modules: `auth`, `dashboard`, `tasks`, `notifications` and `settings`.

The dependency rules are:

* `features → core, shared`;
* `core → shared`;
* `shared → nothing`;
* **never `feature → feature`.**

The last rule is the most important one. For example, the dashboard needs the same task data as the
tasks feature. It does not import `TasksStore`; it has its own `DashboardApi` that reads the same REST
resource. The duplication is small (one HTTP call), and in return the two features can evolve, be
tested and even be deleted independently.

### 3.2 Feature structure

Every feature has the same shape, so a developer who knows one feature knows them all:

```
features/tasks/
├── tasks.routes.ts      entry point: routes and feature-scoped providers
├── pages/               container components
├── components/          presentational components
└── data-access/         TasksApi (HTTP) and TasksStore (state + logic)
```

The application shell knows only the entry point of each feature:

```ts
{ path: 'tasks', loadChildren: () => import('./features/tasks/tasks.routes').then(m => m.TASKS_ROUTES) }
```

Everything inside the feature (pages, child routes, services) stays private.

### 3.3 Component responsibilities

| Component / service | Layer | Responsibility |
|---|---|---|
| `App` | root | Only a `<router-outlet>`; the router decides between the auth pages and the shell |
| `Shell`, `Sidebar` | core | Page frame and navigation; show the current user and the unread-notification badge |
| `AuthApi` / `AuthStore` | core | Login and registration requests / session state, logout, profile update, persistence in `localStorage` |
| `authGuard`, `guestGuard` | core | Keep guests out of the app and signed-in users away from `/auth/login` and `/auth/register` |
| `authInterceptor` | core | Adds the `Authorization` header to every request |
| `latencyInterceptor` | core | Delays responses in development so loading states are visible |
| `NotificationsApi` / `NotificationStore` | core | Global notification state; `notify()` is the entry point for every feature |
| `TasksPage` | tasks (container) | Reads `TasksStore`, passes data down, forwards user actions to the store |
| `ListNav`, `TaskGroup`, `TaskRow`, `TaskCreateRow` | tasks (presentational) | Lists panel, status group, one row, inline creation form |
| `TasksApi` / `TasksStore` | tasks (data-access) | HTTP / tasks state, grouping, sorting, filtering by list, notifications |
| `DashboardPage`, `StatCard`, `UpcomingTasks` | dashboard | Container and presentational components of the dashboard |
| `dashboard-stats.ts` | dashboard (logic) | Pure functions computing statistics; no Angular dependency |
| `NotificationsPage`, `NotificationItem` | notifications | Inbox container and one notification item |
| `SettingsPage`, `SettingsForm`, `SettingsStore` | settings | Container, form (presentational) and saving state |
| `LoadingSpinner`, `ErrorMessage`, `DonutChart`, `BarChart`, `Icon` | shared | Generic UI reused by every feature |

## 4. Patterns used

**Standalone components.** All components are standalone, which is the default since Angular 19.
Each component declares its own `imports`, so its dependencies are visible in one place.
There are no `NgModule`s, which removes a whole layer of configuration.

**Feature-based architecture with lazy loading.** Code is grouped by business capability, not by
technical type. Each feature is loaded on demand with `loadChildren`. The production build confirms
that each feature becomes its own chunk:

| Chunk | Raw size |
|---|---|
| main (Angular + core + shared) | 299 kB |
| tasks-routes | 19.8 kB |
| dashboard-routes | 11.6 kB |
| settings-routes | 6.1 kB |
| notifications-routes | 4.2 kB |
| auth-routes | 8.8 kB |

**Core / Shared layers.** These are described in section 3.1. `core` holds singletons and
infrastructure, `shared` holds stateless reusable building blocks.

**Container / Presenter (smart / dumb components).** Pages are containers: they inject a store and
contain no logic. Presentational components communicate only through `input()` and `output()`.
For example, `TaskRow` does not decide what the next status is; it emits `statusClick`, and the page
calls `store.changeStatus(task, nextStatus(task.status))`. As a result, presentational components can be
reused and tested without any services.

**Hierarchical dependency injection.** Global services are registered in the root injector. Feature
services are registered in the `providers` of the feature's route:

```ts
{ path: '', providers: [TasksApi, TasksStore], children: [
    { path: '', component: TasksPage },
    { path: ':listId', component: TasksPage },
] }
```

Angular creates a child environment injector for this route. Both pages share one `TasksStore`, so
switching between lists does not reload the data. At the same time, no other feature can inject it.
DI also makes testing easy: in `tasks-store.spec.ts` the real `TasksApi` is replaced with a fake
through `{ provide: TasksApi, useValue: fakeApi }`.

**Store (service-with-a-signal) pattern.** Each store keeps its whole state in one private
`signal`. It exposes read-only `computed` selectors and changes state only through action methods.
This is the Angular equivalent of a Redux store without the boilerplate.

**Functional guards and interceptors.** `authGuard`/`guestGuard` (`CanActivateFn`) and
`authInterceptor`/`latencyInterceptor` (`HttpInterceptorFn`) are plain functions that use `inject()`.
Cross-cutting concerns (access control, auth headers) are therefore implemented once, in `core`,
instead of in every feature.

## 5. State management and asynchronous operations

### 5.1 Global and feature state

| State | Where | Lifetime |
|---|---|---|
| User session | `AuthStore` (core, root) | Whole app; persisted in `localStorage` |
| Notifications | `NotificationStore` (core, root) | Whole app; reloaded on login, cleared on logout |
| Tasks and lists | `TasksStore` (tasks route) | While the tasks feature is loaded; shared by its pages |
| Dashboard data | `DashboardStore` (dashboard route) | Reloaded on every visit, so the numbers are always up to date |
| Settings saving state | `SettingsStore` (settings route) | Only the save request; user data stays in `AuthStore` |
| UI-only state (collapsed group, open form) | inside the component (`signal`) | The component's lifetime |

The rule is simple: state goes to the **lowest level that needs it**. Only state used by several
independent parts of the app is global.

### 5.2 Predictable state updates

Every store follows the same four rules:

1. The state is one private `signal` that nobody outside the store can write.
2. Components read it through `computed` selectors such as `tasks()`, `groups()` or `unreadCount()`.
3. Components change it only by calling actions such as `load()`, `create()` or `markAsRead()`.
4. Each change creates a new state object (`{ ...current, ...changes }`), so it is never mutated in place.

Because of this, every change can be traced to exactly one action. Derived data (task groups, list
counts, statistics, unread count) is never stored. It is computed from the state, so it cannot get out
of sync.

### 5.3 Loading, success and error

All asynchronous state uses one shared type:
`LoadStatus = 'idle' | 'loading' | 'success' | 'error'`. A typical action looks like this:

```ts
load(): void {
  this.patch({ status: 'loading', error: null });
  forkJoin({ tasks: this.api.getTasks(), lists: this.api.getLists() }).subscribe({
    next:  ({ tasks, lists }) => this.patch({ tasks, lists, status: 'success' }),
    error: () => this.patch({ status: 'error', error: 'Could not load tasks. Is the API running?' }),
  });
}
```

Templates render the status with `@switch`: `LoadingSpinner` while loading, the content on success,
and `ErrorMessage` with a Retry button on error. Mutations (create, update, delete) are
**pessimistic**: the state changes only after the server confirms. If the request fails, the data stays
unchanged and an inline error is shown. This behaviour is covered by a unit test. The
`latencyInterceptor` adds a 400 ms delay in development, so the loading states are visible during the
demonstration.

### 5.4 Communication between independent components

The tasks feature, the sidebar and the notifications inbox are independent, yet they react to each
other's events. The connection is the global `NotificationStore` (see `docs/ARCHITECTURE.md`, diagram 5):

1. The user creates a task in `TaskCreateRow`, which emits `create`.
2. `TasksPage` calls `TasksStore.create()`, and the store sends `POST /tasks`.
3. On success the store calls `NotificationStore.notify('task-created', ...)`.
4. `NotificationStore` checks the user's preferences from `AuthStore`, sends `POST /notifications`
   and updates its state.
5. The badge in `Sidebar` (`unreadCount()`) and the list in `NotificationsPage` re-render automatically,
   because they read the same signal.

Neither component imports the other. Further examples of the same principle:

* After the profile is saved in `settings`, the sidebar immediately shows the new name, because both
  read `AuthStore.user`.
* `NotificationStore` uses an `effect()` on `AuthStore.user`, so it loads notifications after login and
  clears them after logout. `AuthStore` itself does not know that notifications exist.

## 6. Scalability and maintainability issues

The architecture solves the main problems of a small application. Several issues will appear as
the application grows:

1. **Duplicated data access between features.** `DashboardApi` and `TasksApi` both read `/tasks`.
   With many features this becomes duplicated code and extra requests. *Mitigation:* move shared
   read-only access into a `shared/data-access` library, or add HTTP caching in an interceptor.
2. **No server-side aggregation.** The dashboard downloads all tasks and computes statistics in the
   browser. With thousands of tasks this becomes slow. *Mitigation:* a `/stats` endpoint, plus
   pagination of `/tasks`.
3. **Stale data between features.** The dashboard reloads on every visit, but `TasksStore` caches its
   data, so changes made by other users are not visible until reload. *Mitigation:* a refresh policy
   (time-based or on focus), or real-time updates over WebSocket pushed into the stores.
4. **The global store can become a "god service".** `NotificationStore` is the integration point between
   features. If every new cross-feature interaction is added there, it grows without limit.
   *Mitigation:* introduce a typed domain-event bus in `core` (`TaskCreated`, `TaskCompleted`), so that
   features publish events and subscribers react.
5. **Layer rules are conventions only.** Nothing prevents a developer from importing one feature into
   another. *Mitigation:* enforce the rules with lint rules (`eslint-plugin-boundaries`) or an Nx
   workspace with module-boundary tags.
6. **Mock authentication.** json-server cannot verify passwords, so `AuthApi` checks them on the client and
   new passwords are stored as plain text in `db.json`.
   This is acceptable for a prototype but insecure in production. The design limits the impact: only
   `AuthApi.login()` and `AuthApi.register()` have to change to `POST /auth/login` and
   `POST /auth/register` returning a JWT.
7. **Pessimistic updates feel slow on a real network.** *Mitigation:* optimistic updates with rollback.
   This is a local change inside the store actions; components are not affected.
8. **Hand-written charts.** The SVG/CSS charts are light and fully controlled, but they lack axes,
   tooltips and animations. *Mitigation:* replace the two `shared/ui` chart components with a chart
   library. Features would not change, because they only pass `ChartItem[]` / `BarItem[]`.

## 7. Comparison with an alternative architecture: NgRx Store

The most common alternative for Angular state management is **NgRx Store**, an implementation of the
Redux pattern: one global immutable store, actions, reducers, selectors and effects.

| Criterion | Services + signals + DI (chosen) | NgRx Store (Redux) |
|---|---|---|
| Boilerplate | Low: one class per feature store | High: actions, reducer, selectors and effects per feature |
| Learning curve | Low: plain TypeScript classes and signals | High: Redux concepts plus RxJS operators in effects |
| Predictability | High within one store: private state, actions as methods | Very high: every change is a serialisable action passing through one reducer |
| Debugging tools | Angular DevTools (signal graph) | Redux DevTools with time-travel debugging and action log |
| State scoping | Natural: root or route-level providers | One global store; feature state slices are registered lazily |
| Cross-feature communication | Shared global service (`NotificationStore`) | Actions dispatched by one feature, handled by another's effects |
| Bundle size | No extra dependency | Adds `@ngrx/store` and `@ngrx/effects` |
| Best for | Small and medium apps, small teams, fast development | Large apps, many teams, complex flows, audit or undo requirements |

**Why not NgRx here.** The application has five modules with fairly simple state. With NgRx, adding a
task would need an action, a success action, a failure action, a reducer case, an effect and a selector:
about 6 pieces of code instead of one `create()` method. The benefits of NgRx (time-travel debugging, a
strict global event log) matter in large applications with many developers. For this project they do
not outweigh the cost. Signal-based stores give the same core guarantees (single source of truth,
read-only selectors, explicit actions, immutable updates) with far less code.

**When to switch.** If the application grew to dozens of features and several teams, two things would
become valuable: features communicating through actions instead of a shared service (this solves
problem 4 in section 6), and the action log in Redux DevTools. Because the current stores already
follow a Redux-like discipline, migration would be local. The public API of each store (selectors and
action methods) can be kept and reimplemented on top of NgRx, and the components would not change.

**Note on the React alternative.** The assignment also allowed React, with a feature-based architecture,
Container/Presenter and Context API or Redux Toolkit. These concepts map directly onto this solution:
feature folders correspond to feature folders, pages to containers, root services to context providers,
and stores to Redux Toolkit slices. Angular was chosen because hierarchical DI, a built-in router with
lazy loading, guards, interceptors and reactive forms are part of the framework. With React each of
these would require a separate library decision.

## 8. Justification of technology and design decisions

* **Angular 22 with standalone components and signals.** This is the current recommended Angular style.
  It requires no NgModules, uses fine-grained reactivity and runs zoneless by default. Signals make
  derived state (`computed`) trivial and avoid manual subscriptions in components.
* **RxJS only at the HTTP boundary.** `HttpClient` returns Observables, and RxJS is used only where it is
  strongest: combining requests (`forkJoin`) and in interceptors (`delay`). The state itself lives in
  signals, which are simpler to read in templates.
* **TypeScript in strict mode with union types.** `TaskStatus`, `TaskPriority` and `NotificationType`
  are derived from `as const` arrays. The compiler therefore checks that every status has a label and
  colour (`Record<TaskStatus, ...>`), and adding a new status produces errors everywhere it must be handled.
* **json-server as the mock REST API.** It provides a real HTTP API (GET/POST/PATCH/DELETE, filtering,
  sorting) with zero backend code. The app is written against REST URLs, so a real backend can replace
  it by changing `API_BASE_URL`. Demo data is stored in `db.seed.json` and copied to `db.json`, so the
  repository stays clean while the app is used.
* **Reactive forms** for login, registration (with a cross-field password validator), settings and inline task creation. They give typed values and
  validators, and the validation logic lives in the TypeScript class rather than in the template.
* **No UI component library.** The ClickUp-like design is strict and simple, so a small set of global
  CSS variables (design tokens) and a few shared components were enough. This kept the bundle small and
  the code easy to read for the defense.
* **Unit tests where the logic is.** 24 tests with Vitest cover what can break: the tasks store (status
  transitions, error handling, grouping, filtering, notifications), the auth store (login,
  registration, logout), the password-confirmation validator, the dashboard statistics (pure
  functions) and the auth guards. Presentational components contain no logic, so they need no tests.

## 9. Conclusion

*trackboard* demonstrates a modular Angular architecture:

* five independent, lazy-loaded features;
* `core` and `shared` layers with explicit dependency rules;
* a clear split between presentational components, stores and API services;
* hierarchical DI that separates global state from feature state.

State is managed by signal-based stores with a uniform loading/success/error lifecycle and predictable,
immutable updates. Independent components communicate through global services instead of importing
each other. The main risks of this approach (duplicated data access, global services growing too large,
rules that are not enforced by tooling) are known, have clear mitigations, and can be addressed
step by step without rewriting the features.
