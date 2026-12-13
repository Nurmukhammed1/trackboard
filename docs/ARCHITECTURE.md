# Architecture

This document describes the architecture of **trackboard**: the layers, the project structure,
component responsibilities and how the parts communicate.

## 1. Layers and dependency rules

The application is split into three layers. Arrows show the only allowed direction of imports.

```mermaid
flowchart TB
    subgraph APP["app (root)"]
        CFG["app.config.ts<br/>root providers"]
        RT["app.routes.ts<br/>lazy routes + guards"]
    end

    subgraph FEATURES["features/ — independent, lazy-loaded"]
        F_AUTH["auth<br/>login, registration"]
        F_DASH["dashboard<br/>analytics + charts"]
        F_TASKS["tasks<br/>lists, task management"]
        F_NOTIF["notifications<br/>inbox"]
        F_SET["settings<br/>profile + preferences"]
    end

    subgraph CORE["core/ — app-wide singletons"]
        C_AUTH["AuthStore / AuthApi<br/>guards"]
        C_NOTIF["NotificationStore /<br/>NotificationsApi"]
        C_HTTP["HTTP interceptors"]
        C_LAYOUT["Shell + Sidebar"]
    end

    subgraph SHARED["shared/ — reusable, no dependencies"]
        S_MODELS["models<br/>Task, User, AppNotification, LoadStatus"]
        S_UI["UI components<br/>Icon, LoadingSpinner, ErrorMessage,<br/>DonutChart, BarChart"]
    end

    API[("REST API<br/>json-server")]

    APP --> FEATURES
    APP --> CORE
    FEATURES --> CORE
    FEATURES --> SHARED
    CORE --> SHARED
    CORE -- HttpClient --> API
    FEATURES -- HttpClient --> API
```

| Rule | Why |
|---|---|
| A feature never imports another feature | Features can be developed, tested, changed or removed independently. |
| Features may use `core` and `shared` | Common infrastructure and UI are written once. |
| `core` may use `shared`, never `features` | The shell and global services do not depend on any concrete feature. |
| `shared` imports nothing from the app | Shared code stays generic and reusable. |

## 2. Project structure

```
src/app/
├── app.config.ts            Root providers: router, HttpClient + interceptors
├── app.routes.ts            Top-level routes: /auth (login, register) + Shell with lazy features
├── app.ts                   Root component (only <router-outlet>)
│
├── core/                    Singletons used by the whole app (providedIn: 'root')
│   ├── auth/                AuthApi, AuthStore (session state), authGuard, guestGuard
│   ├── notifications/       NotificationsApi, NotificationStore (global notification center)
│   ├── http/                authInterceptor (token header), latencyInterceptor (dev delay)
│   ├── layout/              Shell (page frame) and Sidebar (navigation, user, unread badge)
│   └── config/              API_BASE_URL
│
├── shared/                  Reusable code without app-specific dependencies
│   ├── models/              Task, TaskList, User, AppNotification, LoadStatus + helpers
│   └── ui/                  Icon, LoadingSpinner, ErrorMessage, DonutChart, BarChart
│
└── features/                Functional modules, each one lazy-loaded
    ├── auth/                Login and registration pages
    ├── dashboard/           Statistics, charts, upcoming deadlines
    ├── tasks/               ClickUp-style lists, tasks grouped by status
    ├── notifications/       Inbox
    └── settings/            Profile and notification preferences
```

Every feature has the same internal structure:

```
features/<name>/
├── <name>.routes.ts     Entry point: routes + feature-scoped providers
├── pages/               Container (smart) components — connect state and UI
├── components/          Presentational (dumb) components — inputs/outputs only
└── data-access/         API services (HTTP) and the feature store (state + logic)
```

## 3. Separation of concerns inside a feature

```mermaid
flowchart LR
    subgraph UI["UI layer"]
        P["TasksPage<br/>(container)"]
        C1["ListNav"]
        C2["TaskGroup"]
        C3["TaskRow"]
        C4["TaskCreateRow"]
    end
    subgraph LOGIC["Business logic + state"]
        S["TasksStore<br/>signal state, computed selectors, actions"]
    end
    subgraph DATA["Data access"]
        A["TasksApi<br/>HTTP only"]
    end

    P -- "inject()" --> S
    S -- "inject()" --> A
    A -- "GET/POST/PATCH/DELETE" --> API[("REST API")]
    P -- "[inputs]" --> C1 & C2
    C2 -- "[inputs]" --> C3 & C4
    C3 -. "(outputs)" .-> C2
    C4 -. "(outputs)" .-> C2
    C2 -. "(outputs)" .-> P
```

* **Presentational components** receive data through `input()` and report user actions through `output()`.
  They never call services.
* **Container components** (pages) inject the store, pass its selectors down and call its actions.
* **Stores** hold state and business rules (grouping, sorting, statistics, when to notify).
* **API services** only perform HTTP requests and return `Observable`s.

## 4. Dependency injection hierarchy

```mermaid
flowchart TB
    ROOT["Root injector (providedIn: 'root')<br/>AuthStore · AuthApi · NotificationStore · NotificationsApi · HttpClient · Router"]
    T["/tasks route injector<br/>TasksApi · TasksStore"]
    D["/dashboard route injector<br/>DashboardApi · DashboardStore"]
    S["/settings route injector<br/>SettingsStore"]
    ROOT --> T
    ROOT --> D
    ROOT --> S
```

* **Global state** (session, notifications) is provided in the root injector, so there is one instance for the whole app.
* **Feature state** is provided in the `providers` array of the feature's route.
  Angular creates a child injector for that route, so `TasksStore` exists only inside `/tasks`
  and is shared by its pages (`/tasks` and `/tasks/:listId`). Another feature cannot inject it.

## 5. Communication between independent components

The tasks feature, the sidebar and the notifications feature do not know about each other.
They communicate through the global `NotificationStore`:

```mermaid
sequenceDiagram
    actor U as User
    participant Row as TaskCreateRow (tasks)
    participant Page as TasksPage (tasks)
    participant TS as TasksStore (tasks)
    participant API as REST API
    participant NS as NotificationStore (core)
    participant SB as Sidebar (core)
    participant Inbox as NotificationsPage

    U->>Row: types a title, presses Enter
    Row-->>Page: (create) NewTask
    Page->>TS: create(newTask)
    TS->>API: POST /tasks
    API-->>TS: created task
    TS->>TS: state.update(tasks + created)
    TS->>NS: notify('task-created', message)
    NS->>NS: checks user settings
    NS->>API: POST /notifications
    API-->>NS: created notification
    NS->>NS: state.update(items)
    NS-->>SB: unreadCount() changes → badge re-renders
    NS-->>Inbox: items() changes → list re-renders
```

Other examples of the same principle:

* Saving the profile in **settings** updates `AuthStore.user`, and the **sidebar** shows the new name immediately.
* `NotificationStore` reacts to login/logout of `AuthStore` with an `effect()`: it loads or clears notifications.

## 6. Asynchronous state

Every store follows the same pattern:

```ts
private readonly state = signal<State>({ data: [], status: 'idle', error: null });

readonly data   = computed(() => this.state().data);     // read-only selectors
readonly status = computed(() => this.state().status);

load(): void {                                           // the only way to change state
  this.patch({ status: 'loading', error: null });
  this.api.getAll().subscribe({
    next:  (data) => this.patch({ data, status: 'success' }),
    error: ()     => this.patch({ status: 'error', error: 'Could not load ...' }),
  });
}
```

`LoadStatus = 'idle' | 'loading' | 'success' | 'error'` is shared by all stores, and every page renders
it the same way with `@switch`: `LoadingSpinner` → content → `ErrorMessage` with a Retry button.
