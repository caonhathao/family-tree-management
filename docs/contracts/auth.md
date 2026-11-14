# Auth contract (wireframe mock)

Mock file: `src/mocks/wireframe/auth.mock.ts`, `src/mocks/wireframe/invite.mock.ts`

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| Register (no token) | s02-register | success / conflict | POST | `/api/auth/register` | Public | `{ fullName, email, password }` | `{ user: { id, fullName, email, groupId: null, avatar: null, role: "USER" }, tokens: { accessToken: "mock.<id>", refreshToken: "mock-refresh.<id>", accessTokenExpiresIn: 900, refreshTokenExpiresIn: 604800 } }` | 400 `errors.email` | Existing |
| Register (expired invite) | s02-register | error banner | POST | `/api/auth/register?token=<expired>` | Public | `{ fullName, email, password }` + query `token` | — | 404 `errors.token: ["INVITE_EXPIRED"]` | Existing |
| Register (valid invite) | s02-register | success + join | POST | `/api/auth/register?token=<valid>` | Public | `{ fullName, email, password }` + query `token` | `{ user: {..., groupId: invite.groupId }, tokens: {...}, group: { id, name, role: "VIEWER" } }` | 400 duplicate email | Existing |
| Login base | s03-login | success / invalid (401 generic copy "Email hoặc mật khẩu không đúng") | POST | `/api/auth/login-base` | Public | `{ email, password }` | `{ user: { id, fullName, email, groupId, avatar: null, role: "USER" }, tokens: {...} }` | 401 `{ message: "Email hoặc mật khẩu không đúng", data: null }` (identical for unknown email vs wrong password) | Existing |
| Current user | protected screens | loaded / unauth | GET | `/api/auth/me` | Cookie `access_token` (Bearer `mock.<id>` / `__mockToken`) | — | `{ user: { id, fullName, email, hasGroup, groupId, groupRole: "OWNER"\|"EDITOR"\|"VIEWER"\|null } }` | 401 `{ message: "Không xác thực" }` | Existing |
| Forgot password | s04-forgot | idle / sending → sent (redirect to sent page) | POST | `/api/auth/forgot-password` | Public | `{ email }` | `null` (always 200, identical for known/unknown email) | — | Needs new API |
| Reset password | s04-forgot-reset | form (warn banner, ack unchecked, submit disabled) / success / invalid token (danger banner) / no token | POST | `/api/auth/reset` | Public | `{ password, token }` | `null` | 400 `errors.token: ["RESET_TOKEN_INVALID"]` | Existing |
| Logout | app shell | — | POST | `/api/auth/logout` | Cookie | — | `null` | — | Existing |
| Invite info | s05-invite | valid / expired stop | GET | `/api/invite/:token` | Public | path `token` | `{ token, status: "valid", groupName, inviterName, role: "VIEWER", expiresAt, groupId }` | 404 `{ message: "Link mời không còn hiệu lực", errors: { token: ["INVITE_EXPIRED"] } }` | Existing (GET /invite/:token) — audit response shape (needed by FE Task 6 banner) |

## Real backend notes (Task 4)

- **Forgot password** (`POST /api/auth/forgot-password`, body `{ email }`): backend always returns `200 { success: true, code: 200, message: "OK", data: null }` for both known and unknown emails (no email enumeration). Any email format validation happens client-side. The reset link is delivered out-of-band; the frontend never receives a token from this endpoint.
- **Reset password** (`POST /api/auth/reset`, body `{ password, token }`): consumes the reset token (one-time use). On success the backend revokes **all** existing sessions for the account, so the frontend must clear `access_token` / `refresh_token` cookies (handled by `resetPasswordAction`). Invalid/expired token → `400 { errors: { token: ["RESET_TOKEN_INVALID"] } }`.
- **Register token passthrough**: when an invite token is present it is forwarded as `?token=` query param (not in the body). Backend joins the new user to the invite's group as `VIEWER` when the token is valid; expired/unknown tokens return `404 { errors: { token: ["INVITE_EXPIRED"] } }`.
