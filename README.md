# trackboard

A ClickUp-style task tracker built with **Angular 22** and **TypeScript**: standalone components,
feature-based structure, Core/Shared layers, hierarchical dependency injection and signal-based state.

## Features

| Module | What you can do |
|---|---|
| **Authentication** | Create an account, sign in, stay signed in after reload, sign out |
| **Tasks** | Lists (Backend, Frontend, Design, QA, DevOps), tasks grouped by status, add, change status, delete |
| **Dashboard** | Totals, charts by status and priority, progress by list, upcoming deadlines |
| **Notifications** | Inbox with unread badge, created automatically by task events |
| **Settings** | Edit profile and choose which events create notifications |

## Getting started

Requires Node.js 22.22+, 24.15+ or 26+.

```bash
npm install
npm run dev
```

`npm run dev` starts the mock API (http://localhost:3000) and the app (http://localhost:4200).
Create an account or sign in with `demo@trackboard.dev` / `demo1234`.

| Command | Description |
|---|---|
| `npm run dev` | Mock API + dev server |
| `npm start` | Dev server only |
| `npm run api` | json-server only (creates `db.json` from `db.seed.json` on first run) |
| `npm run api:reset` | Restore demo data |
| `npm test` | Unit tests (Vitest) |
| `npm run build` | Production build |

## Project structure

```
src/app/
├── core/          AuthStore, NotificationStore, guards, interceptors, layout
├── shared/        Models and reusable UI components
└── features/      auth, dashboard, tasks, notifications, settings
    └── <name>/
        ├── <name>.routes.ts   routes + feature-scoped providers
        ├── pages/             container components
        ├── components/        presentational components
        └── data-access/       API service + store
```

Features never import each other; they use only `core` and `shared`.
