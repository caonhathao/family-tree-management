# Auth contract (wireframe mock)

Mock file: `src/mocks/wireframe/auth.mock.ts`, `src/mocks/wireframe/invite.mock.ts`

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| Register (no token) | s02-register | success / conflict | POST | `/api/auth/register` | Public | `{ fullName, email, password }` | `{ user: { id, fullName, email, groupId: null, avatar: null, role: "USER" }, tokens: { accessToken: "mock.<id>", refreshToken: "mock-refresh.<id>", accessTokenExpiresIn: 900, refreshTokenExpiresIn: 604800 } }` | 400 `errors.email` | Existing |
| Register (expired invite) | s02-register | error banner | POST | `/api/auth/register?token=<expired>` | Public | `{ fullName, email, password }` + query `token` | — | 404 `errors.token: ["INVITE_EXPIRED"]` | Existing |
| Register (valid invite) | s02-register | success + join | POST | `/api/auth/register?token=<valid>` | Public | `{ fullName, email, password }` + query `token` | `{ user: {..., groupId: invite.groupId }, tokens: {...}, group: { id, name, role: "VIEWER" } }` | 400 duplicate email | Existing |
| Login base | s03-login | success / invalid | POST | `/api/auth/login-base` | Public | `{ email, password }` | `{ user: { id, fullName, email, groupId, avatar: null, role: "USER" }, tokens: {...} }` | 401 `{ message: "Email hoặc mật khẩu không đúng", data: null }` (identical for unknown email vs wrong password) | Existing |
| Current user | protected screens | loaded / unauth | GET | `/api/auth/me` | Cookie `access_token` (Bearer `mock.<id>` / `__mockToken`) | — | `{ user: { id, fullName, email, hasGroup, groupId, groupRole: "OWNER"\|"EDITOR"\|"VIEWER"\|null } }` | 401 `{ message: "Không xác thực" }` | Existing |
| Forgot password | s04-forgot | sent | POST | `/api/auth/forgot-password` | Public | `{ email }` | `null` (always 200, identical for known/unknown email) | — | Needs new API |
| Reset password | s04-forgot-reset | success / invalid token | POST | `/api/auth/reset` | Public | `{ password, token }` | `null` | 400 `errors.token: ["RESET_TOKEN_INVALID"]` | Existing |
| Logout | app shell | — | POST | `/api/auth/logout` | Cookie | — | `null` | — | Existing |
| Invite info | s05-invite | valid / expired stop | GET | `/api/invite/:token` | Public | path `token` | `{ token, status: "valid", groupName, inviterName, role: "VIEWER", expiresAt, groupId }` | 404 `{ message: "Link mời không còn hiệu lực", errors: { token: ["INVITE_EXPIRED"] } }` | Existing (GET /invite/:token) — audit response shape (needed by FE Task 6 banner) |
