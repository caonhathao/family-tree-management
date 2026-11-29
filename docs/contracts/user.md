# User contract (wireframe mock)

Mock file: `src/mocks/wireframe/user.mock.ts`

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| Get user profile | s17-account | loaded | GET | `/api/users/:id` | Bearer/cookie | path `id`, optional `type` | `{ id, fullName, avatar, email, providers[], userProfile: { fullName, avatar, ... }, groups, invites }` | 404 not found | Existing |
| Update user profile | s17-account | saving | PATCH | `/api/users/:id` | Bearer/cookie | multipart/form: `fullName`, `avatar` (file or url) | `{ id, fullName, avatar, email, providers[], ... }` | 404 not found | Existing |
| Change email | s18-security | success / conflict | POST | `/api/users/:id/change-email` (alias `/api/auth/change-email`) | Bearer/cookie | `{ newEmail, password }` | `{ success: true, message: "ok" }` | 401 wrong password, 409 conflict | Existing |
| Linked auth providers | s18-security | list | GET | `/api/users/:id/auth-providers` | Bearer/cookie | path `id` | `[{ id, provider }]` | 404 not found | Existing |
| Auth logs | s18-security | list | GET | `/api/users/:id/auth-logs` | Bearer/cookie | query `page`, `limit` | `{ data: [...], pagination: { totalItems, totalPages, currentPage, pageSize } }` | 404 not found | Existing |
| Delete account | s18-security | confirm | DELETE | `/api/auth/account` | Bearer/cookie | `{ password? }` | `{ success: true }` (transfers group ownership to next member, or removes group if none) | 401 wrong password | Existing |

## Real backend notes

- `PATCH /api/users/:id` accepts multipart form with optional `avatar` file (jpg/jpeg/webp, max 2MB) and updates `userProfile`.
- `POST /api/auth/change-email` requires current password; updates both `account.email` and `user.email`; revokes other sessions.
- `DELETE /api/auth/account` requires password when a base (password) account exists; transfers ownership of led groups to next OWNER/EDITOR/member, deleting group if no successor.
- `GET /api/users/:id` supports `type=self|target`; self returns `groups`/`invites` counts.