# Kanban Flow

Kanban Flow is a full-stack task board application with a premium UI, authentication, drag-drop workflow management, and responsive mobile/desktop experiences.

## Tech Stack

- Frontend: Angular 21, TypeScript, Tailwind CSS, Angular CDK
- Backend: Node.js, Express, MongoDB (Mongoose)
- Auth: JWT access tokens + HttpOnly refresh cookie

## Features

- Signup/login/logout with secure password hashing
- Access-token refresh flow and session restore
- Action-based auth protection on board actions
- Dynamic Kanban columns and drag-drop tasks
- Responsive UI with light/dark mode
- LocalStorage persistence for tasks/columns

## Project Layout

```
NEWPROJECT/
	src/app/
		components/
		guards/
		interceptors/
		models/
		pages/
		services/
	server/
	scripts/
```

## Setup

```bash
npm install
```

## Run Commands

Run from `NEWPROJECT` directory.

- Frontend (auto-select free port):

```bash
npm run dev
```

- Backend only:

```bash
npm run server
```

- Frontend + backend together:

```bash
npm run dev:all
```

## Build and Validation

```bash
npm run build
npm run smoke:auth
```

Optional backend API tests:

```bash
npm run test:server
```

## Environment Variables

Copy `.env.example` and configure values as needed.

Core variables used by server:

- `AUTH_API_PORT` (default: `4000`)
- `MONGODB_URI` (default: `mongodb://127.0.0.1:27017/kanban_auth`)
- `JWT_SECRET`
- `TOKEN_EXPIRES_IN`
- `REFRESH_TOKEN_EXPIRES_IN_DAYS`
- `COOKIE_SECURE`
- `CORS_ORIGIN`
- `ALLOW_LOCALHOST_ORIGINS`

## Notes for Maintainers

- Primary repository root is `NEWPROJECT`.
- Use scripts in `NEWPROJECT/package.json` as the single source of truth.
- Avoid committing generated artifacts (`dist`, `.angular`, `node_modules`) and environment secrets.
