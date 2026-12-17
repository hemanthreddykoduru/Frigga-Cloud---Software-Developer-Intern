# BugTrail

A small issue tracker for teams. Create projects, log bugs with severity, move them through an enforced status workflow, and discuss them in comments. Built with MongoDB, Express, React and Node.

> Status: backend and client implemented. Remaining: screenshots, Code0 log, deployment notes.

## Features
- [x] Register / login (JWT)
- [x] Projects with members
- [x] Issues: title, description, severity, status, assignee
- [x] Status workflow enforced by the API (`open → in_progress → in_review → done`, one step back, reopen from done)
- [x] Comments on issues
- [x] Filter issues by status, severity, assignee; text search

## Tech stack
MongoDB + Mongoose, Express 4, React 18 (Vite), Node, Zod (validation), JWT + bcrypt (auth), Jest + Supertest + mongodb-memory-server (tests).

## Architecture
```
React (Vite) ──JSON──> Express API ──Mongoose──> MongoDB
routes → controllers → services → models
middleware: auth, validate (zod), errorHandler
```
Errors always return `{ "error": { "message": "...", "details": ... } }`.

## Setup
```bash
# 1. API
cd server
cp .env.example .env      # set MONGO_URI and JWT_SECRET
npm install
npm run dev               # http://localhost:5000

# 2. Client (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173 (proxies /api to :5000)
```

## Tests
```bash
cd server && npm test
```
46 integration tests (Jest + Supertest) cover auth, project membership and ownership rules, issue validation, filters, the status workflow (including 409s), comment permissions, and cascade deletes. They run against an in-memory MongoDB (`mongodb-memory-server` downloads a `mongod` binary on first run). If your network blocks that download, point it at a local binary: `MONGOMS_SYSTEM_BINARY=/path/to/mongod npm test`.

## API
Full request/response shapes: [docs/API_CONTRACT.md](docs/API_CONTRACT.md). Errors are always `{ "error": { "message", "details" } }`.

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Projects | `GET/POST /api/projects`, `GET/PATCH/DELETE /api/projects/:id`, `POST /api/projects/:id/members`, `DELETE /api/projects/:id/members/:userId` |
| Issues | `GET/POST /api/projects/:id/issues`, `GET/PATCH/DELETE /api/issues/:id`, `PATCH /api/issues/:id/status` |
| Comments | `GET/POST /api/issues/:id/comments` |

Rules: only project members can touch a project's data (403 otherwise); only the owner can edit/delete the project or add members; only the reporter or owner can delete an issue; assignees must be members; status moves follow `open → in_progress → in_review → done` (one step back allowed, `done → open` to reopen), anything else is a 409.

## Live Demo
- **URL:** https://www.hemanthk.cv/login
- **Demo Account:** `hemanth@bugtrail.dev` / `BugTrail123!`

## Screenshots

### Projects Dashboard
![Projects Dashboard](docs/screenshots/projects.png)

### Create Issue Form
![Create Issue Form](docs/screenshots/new-issue.png)

### Project Board (Kanban Workflow)
![Project Board](docs/screenshots/board.png)

## AI development experience (Code0)
Used the **Code0 VS Code Extension** (`frigga.code0`) across 4 core activities:
1. **Backend API & Status Workflow Enforcement** — generated the transition map, `PATCH /api/issues/:id/status` endpoint, and Zod validation; verified `409` handling via `workflow.test.js`.
2. **MongoDB & Mongoose Schema Design + Cascade Deletes** — scaffolded `User`, `Project`, `Issue`, and `Comment` models and cascade cleanup; verified ownership/membership guards in tests.
3. **React Project Board & Filtering UI** — built `ProjectBoard`, `IssueCard`, `Filters`, and `IssueForm`; verified live against MongoDB Atlas.
4. **Integration Test Suite** — generated 6 Jest + Supertest suites; ran and verified all **46/46 tests** pass.

Full entries in [docs/CODE0_LOG.md](docs/CODE0_LOG.md).

## Known limitations
No real-time updates, no attachments, no email notifications. The issue list returns at most 500 issues (no pagination yet). JWT is stored in localStorage (simple, but exposed to XSS). No rate limiting on auth routes.
