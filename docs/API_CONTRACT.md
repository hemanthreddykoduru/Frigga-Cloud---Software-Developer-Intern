# API contract (client is built against this; backend must match)

All errors: `{ "error": { "message": string, "details"?: any } }`. Auth: `Authorization: Bearer <jwt>`.

| Method | Path | Body / query | Success |
|---|---|---|---|
| POST | /auth/register | `{name,email,password}` | 201 `{token,user}` |
| POST | /auth/login | `{email,password}` | 200 `{token,user}` |
| GET | /auth/me | | 200 `{user}` |
| GET | /projects | | 200 `{projects:[]}` (member of) |
| POST | /projects | `{name,description?}` | 201 `{project}` |
| GET | /projects/:id | | 200 `{project}` (`owner`, `members` populated as `{_id,name,email}`) |
| POST | /projects/:id/members | `{email}` (owner only) | 200 `{project}` |
| GET | /projects/:id/issues | `?status&severity&assignee&q` | 200 `{issues:[]}` (`assignee`,`reporter` populated as `{_id,name}`) |
| POST | /projects/:id/issues | `{title,description?,severity?,assignee?}` | 201 `{issue}` |
| GET | /issues/:id | | 200 `{issue}` (`project` as id, `assignee`,`reporter` populated) |
| PATCH | /issues/:id | any of `{title,description,severity,assignee}` | 200 `{issue}` |
| PATCH | /issues/:id/status | `{status}` | 200 `{issue}`; invalid move -> 409 |
| DELETE | /issues/:id | | 204 |
| GET | /issues/:id/comments | | 200 `{comments:[]}` (`author` populated `{_id,name}`), oldest first |
| POST | /issues/:id/comments | `{body}` | 201 `{comment}` |

`user` = `{_id,name,email}`. Non-members get 403 on project/issue/comment routes.

Notes for the backend validators:
- `assignee` may be `null` (unassigned) on create and update; when set it must be a project member.
- Issue `title` is required and trimmed (max 140); `description` max 4000; comment `body` max 2000; password min 8.
- Validation failures: 400 with `details: [{path,message}]` (the client renders these).
