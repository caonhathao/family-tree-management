# Auth contract (wireframe mock)

Mock file: `src/mocks/wireframe/auth.mock.ts`, `src/mocks/wireframe/invite.mock.ts`

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| Register (no token) | s02-register | success / conflict | POST | `/api/auth/register` | Public | `{ fullName, email, password }` | `{ user: { id, fullName, email, groupId: null, avatar: null, role: "USER" }, tokens: { accessToken: "mock.<id>", refreshToken: "mock-refresh.<id>", accessTokenExpiresIn: 900, refreshTokenExpiresIn: 604800 } }` | 400 `errors.email` | Existing |
| Register (expired invite) | s02-register | error banner | POST | `/api/auth/register?token=<expired>` | Public | `{ fullName, email, password }` + query `token` | — | 404 `errors.token: ["INVITE_EXPIRED"]` | Existing |
| Register (valid invite) | s02-register | success + join | POST | `/api/auth/register?token=<valid>` | Public | `{ fullName, email, password }` + query `token` | mock: `{ user: {..., groupId: invite.groupId }, tokens: {...}, group: { id, name, role: "VIEWER" } }` — **real backend trả `{ user, tokens }`, thiếu `group`** | 400 duplicate email | Existing — **needs backend audit**: thiếu `data.group` / `user.groupId` |
| Login base | s03-login | success / invalid (401 generic copy "Email hoặc mật khẩu không đúng") | POST | `/api/auth/login-base` | Public | `{ email, password }` | `{ user: { id, fullName, email, groupId, avatar: null, role: "USER" }, tokens: {...} }` | 401 `{ message: "Email hoặc mật khẩu không đúng", data: null }` (identical for unknown email vs wrong password) | Existing |
| Current user | protected screens | loaded / unauth | GET | `/api/auth/me` | Cookie `access_token` (Bearer `mock.<id>` / `__mockToken`) | — | mock: `{ user: { id, fullName, email, hasGroup, groupId, groupName, groupRole: "OWNER"\|"EDITOR"\|"VIEWER"\|null } }` — **real backend: `{ id, role }` (phẳng, không wrapper `user`)** — frontend chấp nhận **cả hai shape** | 401 `{ message: "Không xác thực" }` | **needs backend audit** — real `me` nên trả `hasGroup`/`groupId`/`groupName`/`email` |
| Forgot password | s04-forgot | idle / sending → sent (redirect to sent page) | POST | `/api/auth/forgot-password` | Public | `{ email }` | `null` (always 200, identical for known/unknown email) | — | Needs new API |
| Reset password | s04-forgot-reset | form (warn banner, ack unchecked, submit disabled) / success / invalid token (danger banner) / no token | POST | `/api/auth/reset` | Public | `{ password, token }` | `null` | 400 `errors.token: ["RESET_TOKEN_INVALID"]` | Existing |
| Logout | app shell | — | POST | `/api/auth/logout` | Cookie | — | `null` | — | Existing |
| Invite info | s05-invite | valid / expired stop | GET | `/api/invite/:token` | Public | path `token` | `{ token, status: "valid", groupName, inviterName, role: "VIEWER", expiresAt, groupId }` | 404 `{ message: "Link mời không còn hiệu lực", errors: { token: ["INVITE_EXPIRED"] } }` | Existing (GET /invite/:token) — audit response shape (needed by FE Task 6 banner) |

## Real backend notes (Task 4)

- **Forgot password** (`POST /api/auth/forgot-password`, body `{ email }`): backend always returns `200 { success: true, code: 200, message: "OK", data: null }` for both known and unknown emails (no email enumeration). Any email format validation happens client-side. The reset link is delivered out-of-band; the frontend never receives a token from this endpoint.
- **Reset password** (`POST /api/auth/reset`, body `{ password, token }`): consumes the reset token (one-time use). On success the backend revokes **all** existing sessions for the account, so the frontend must clear `access_token` / `refresh_token` cookies (handled by `resetPasswordAction`). Invalid/expired token → `400 { errors: { token: ["RESET_TOKEN_INVALID"] } }`.
- **Register token passthrough**: when an invite token is present it is forwarded as `?token=` query param (not in the body). Backend joins the new user to the invite's group as `VIEWER` when the token is valid; expired/unknown tokens return `404 { errors: { token: ["INVITE_EXPIRED"] } }`.
- **Current user (`GET /api/auth/me`) — needs backend audit**: màn "một tài khoản một cây" (`/invite` không có token) cần biết user đã có cây hay chưa, và tên nhóm, để render conflict screen.
  - **Backend thực tế trả `data = { id, role }`** (`auth.controller.ts` → `getMe()`) — **phẳng, không có wrapper `user`**, và **không** có `hasGroup` / `groupId` / `groupName` / `email`.
  - **Frontend chấp nhận cả hai shape** (`getCurrentUserAction`): shape lồng của mock (`{ user: {...} }`) và shape phẳng của real backend (`{ id, role }`). Shape phẳng được chuẩn hoá thành `{ id, role, hasGroup: false, groupId: null, groupName: null, email: null }`.
  - **Hành vi thực tế ở real mode sau khi chuẩn hoá:**
    - User đã đăng nhập → **không** bị coi là anonymous → **không** redirect `/auth?mode=register&callbackUrl=/invite` → màn "Tạo cây gia phả của bạn" hiện (đúng hành vi base).
    - `hasGroup` **không xác định** (mặc định `false`) → màn conflict "Bạn đã có một cây rồi" **không** render từ `me`.
    - Nếu user thật sự đã có cây: `POST /api/group-family` trả `409 ONE_TREE_PER_ACCOUNT` kèm `data.existingGroupId` / `data.existingGroupName` → `create-group.tsx` chuyển thẳng vào cây hiện có (`/group?groupId=<existingGroupId>`). Đây là **fallback** cho conflict ở real mode.
  - **Cần backend**: mở rộng `GET /api/auth/me` trả `{ user: { id, email, fullName, hasGroup, groupId, groupName, groupRole } }` (hoặc thêm endpoint lookup group riêng) để màn conflict render đúng ngay từ `me` ở production, thay vì phải chờ tới lúc bấm "Tạo nhóm".
  - **Fallback hiện tại**: tên nhóm hiển thị `"cây gia phả hiện có"`, email hiển thị `"Tài khoản của bạn"`.
- **Register with valid invite — `data.group` chỉ có ở mock**: mock trả `data.group = { id, name, role: "VIEWER" }` và frontend dùng `data.group.id` để build link `/group?groupId=<id>` sau khi đăng ký bằng link mời.
  - **Backend thực tế** (`AuthResult` trong `auth.service.ts`) trả `{ user, tokens }` — **không** có `group`. Khi thiếu `group.id`, frontend fallback sang `/group` (không kèm `groupId`) thay vì link hỏng.
  - **Cần backend**: trả kèm `data.group = { id, name, role }` khi register bằng link mời hợp lệ (hoặc trả `user.groupId` đủ dùng).
