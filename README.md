# trackboard

A project and task management single-page application with a ClickUp-style interface, built with
**Angular 22** and **TypeScript** as a demonstration of a **modular frontend architecture**:
standalone components, feature-based structure, Core/Shared layers, hierarchical dependency injection
and signal-based state management.

![Tasks](docs/screenshots/tasks.jpg)

![Dashboard](docs/screenshots/dashboard.jpg)

## Features

| Module | What you can do |
|---|---|
| **Authentication** | Create an account, sign in, stay signed in after reload, sign out. Protected routes (guards) |
| **Tasks** | Lists by area of work (Backend, Frontend, Design, QA, DevOps), tasks grouped by status, inline "Add task", change status, delete, overdue highlighting |
| **Dashboard** | Totals, completion rate, overdue tasks, charts by status, progress by list, open tasks by priority, upcoming deadlines |
| **Notifications** | Inbox with unread badge in the sidebar, mark as read, mark all as read. Created automatically by task events |
| **Settings** | Edit profile (name, email, role) and choose which events create notifications |

Every data screen has explicit **loading**, **success** and **error** states (stop the API to see the error state and the Retry button).

## Tech stack

- Angular 22 (standalone components, signals, new control flow, functional guards and interceptors)
- TypeScript 6
- RxJS (HTTP layer)
- Reactive Forms
- json-server (mock REST API)
- Vitest (unit tests)

## Getting started

### Prerequisites

- Node.js 22.22+, 24.15+ or 26+ (required by Angular 22; tested with Node 26)
- npm

### Installation

```bash
git clone <repository-url>
cd trackboard
npm install
```

### Run

Start the mock API and the Angular dev server together:

```bash
npm run dev
```

Or in two terminals:

```bash
npm run api     # REST API on http://localhost:3000
npm start       # app on http://localhost:4200
```

Open http://localhost:4200 and create an account (http://localhost:4200/auth/register) or sign in with the demo account:

| Email | Password |
|---|---|
| `demo@trackboard.dev` | `demo1234` |

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Mock API + dev server in one terminal |
| `npm start` | Angular dev server (http://localhost:4200) |
| `npm run api` | json-server on http://localhost:3000 (creates `db.json` from `db.seed.json` on first run) |
| `npm run api:reset` | Restore demo data (overwrites `db.json` with `db.seed.json`) |
| `npm test` | Unit tests (Vitest) |
| `npm run build` | Production build into `dist/` |

### Mock API

`db.seed.json` contains the demo data and is tracked in git. On the first `npm run api` it is copied to
`db.json`, which json-server reads and writes. `db.json` is ignored by git, so using the app never
changes tracked files. Available resources:

```
GET/POST/PATCH/DELETE  /tasks
GET                    /lists
GET/PATCH              /users
GET/POST/PATCH         /notifications
```

## Architecture

```
src/app/
├── core/          App-wide singletons: AuthStore, NotificationStore, guards, interceptors, layout
├── shared/        Reusable models and UI components (charts, spinner, error message, icons)
└── features/      Independent lazy-loaded modules
    ├── auth/
    ├── dashboard/
    ├── tasks/
    ├── notifications/
    └── settings/
```

Each feature has the same internal structure:

```
features/<name>/
├── <name>.routes.ts   routes + feature-scoped providers (hierarchical DI)
├── pages/             container components (connect state and UI)
├── components/        presentational components (inputs/outputs only)
└── data-access/       API service (HTTP) + store (state and business logic)
```

Key rules:

- **Features never import each other.** They use only `core` and `shared`.
- **Global state** (session, notifications) lives in `core` and is provided in the root injector.
  **Feature state** is provided in the feature's route, so it exists only inside that feature.
- **Stores** keep state in a private `signal`, expose read-only `computed` selectors and change state only
  through action methods. This makes updates predictable.
- **Independent components communicate through global services.** Creating a task calls
  `NotificationStore.notify()`. The sidebar badge and the inbox update automatically, without knowing
  about the tasks feature.

Full documentation with diagrams:

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): layers, project structure, DI hierarchy, data flow and communication diagrams
- [docs/REPORT.md](docs/REPORT.md): technical report (patterns, state management, scalability issues, comparison with NgRx, justification)

## Tests

```bash
npm test
```

24 unit tests cover the tasks store (status transitions, error handling, grouping, filtering,
notifications), the auth store (login, registration, logout), the password validator,
the dashboard statistics and the auth guards.
