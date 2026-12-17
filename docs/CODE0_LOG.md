# Code0 Usage Log

Activities where the **Code0 VS Code Extension** (`frigga.code0`) was used during the development of BugTrail.

## 1. Backend API & Status Workflow Enforcement
- **Prompt / ask:** Design and implement the Express routes, controller, service, and Zod validator for issue status transitions (`open → in_progress → in_review → done`, one step back, and `done → open` to reopen), returning `409 Conflict` on invalid transitions.
- **What Code0 produced:** Generated the transition map in `issueService.js`, the `PATCH /api/issues/:id/status` route/controller, and Zod enum validation.
- **What I verified / changed myself:** Reviewed the transition table to ensure `done → open` was allowed while `open → done` and `done → in_progress` were blocked, and verified all edge cases with `server/tests/workflow.test.js`.
- **Outcome:** Enforced workflow logic passes all integration tests and works cleanly from the Kanban board UI.

## 2. MongoDB & Mongoose Schema Design + Cascade Deletes
- **Prompt / ask:** Set up Mongoose models for `User`, `Project`, `Issue`, and `Comment` with proper references, indexes, and cascade deletion when a project or issue is deleted.
- **What Code0 produced:** Scaffolded the four Mongoose schemas and service-level cleanup queries for deleting child issues and comments.
- **What I verified / changed myself:** Checked that `Project` membership and `owner` authorization checks run before any cascade delete, and verified against `mongodb-memory-server` in `projects.test.js` and `issues.test.js`.
- **Outcome:** Clean relational integrity in MongoDB with zero orphaned issues or comments.

## 3. React Project Board & Issue Filtering UI
- **Prompt / ask:** Build the `ProjectBoard` page with 4 status columns (`Open`, `In progress`, `In review`, `Done`), inline status dropdowns, and search/severity/assignee filters.
- **What Code0 produced:** Created `ProjectBoard.jsx`, `IssueCard.jsx`, `Filters.jsx`, and `IssueForm.jsx` wired to the Axios API client.
- **What I verified / changed myself:** Tested creating issues, filtering by severity/assignee, and moving issues across columns against the live MongoDB Atlas cluster.
- **Outcome:** Responsive Kanban-style board with real-time state updates after API responses.

## 4. Integration Test Suite (Jest + Supertest)
- **Prompt / ask:** Write integration tests covering auth, project membership/ownership rules, issue validation, filters, status workflow 409s, and comment permissions.
- **What Code0 produced:** Generated `tests/setup.js`, `tests/helpers.js`, and 6 test suites (`auth`, `projects`, `issues`, `workflow`, `comments`, `health`).
- **What I verified / changed myself:** Ran `npm test` (`jest --runInBand`) and confirmed all 6 suites and 46 tests pass against `mongodb-memory-server`.
- **Outcome:** 46/46 passing integration tests providing regression safety.
