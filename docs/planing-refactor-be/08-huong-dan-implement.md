# Hướng dẫn implement Backend (theo frontend contract)

> Tài liệu tổng hợp từ `docs/contracts/*` (mock-first FE) + `docs/planing-refactor-fe` + `docs/planing-refactor-be/01-07`. Backend implement theo các contract này; mọi thay đổi phải giữ envelope `{ success, code, message, data }` và ServiceError `{ message, code, errors }`.

## 1. Module map (FE cần)

| Module BE | Trạng thái | Endpoint chính |
|---|---|---|
| auth | Existing + **new** forgot-password | register, login-base, login-google, me, forgot-password, reset, change-password, change-email, logout, delete-account |
| user | Existing | getDetail, getAll, updateUser (avatar), auth-providers, auth-logs, change-email alias |
| group-family | Existing + **new** transfer-ownership, pin | create, get (role), update, list, delete, quit, join, transfer-ownership, pin |
| group-member | Existing | update role (OWNER only, OWNER not allowed via role dialog), change leader, remove |
| family | Existing + **new** changes, members search, assign photo, generation/positions | get tree, apply changes (batch), search members, assign photo |
| invite | Existing + **new** create | create, get info by token, join |
| photos/albums | **New module** (AlbumsModule stub) | albums CRUD, photos upload/hide/delete/restore/permanent/assign, trash list |
| events | Existing | CRUD + instances |
| activity | **New** (or extend ActivityLog) | list (cursor pagination, filters) |
| notifications | Existing | getAll, markRead, readAll |

## 2. DB schema changes

### 2.1 Bảng mới

- **Album**: `id, groupId, name, description?, createdBy (userId), createdAt, updatedAt`.
- **Photo**: `id, groupId, albumId?, url, hidden (bool), ownerId (userId, not null), deletedBy?, deletedAt?, pinnedMemberId?, createdAt`.
- **Trash**: không bảng riêng — derived từ Photo WHERE deletedAt IS NOT NULL.

### 2.2 Cột/bảng sửa

- **FamilyMember**: thêm `photoId (nullable)` (snapshot pinned photo), `status ("ACTIVE"|"UNKNOWN")`.
- **Family**: thêm `generation (int)`, `positions (json)`.
- **GroupFamily**: drop `isLeader` (F5); role từ member. Thêm `ownerId`.
- **Relationship**: giữ 1 chiều client, server sinh chiều đối (D9). SPOUSE = cặp (sort 2 id).
- **ActivityLog**: bảng mới (hoặc dùng có sẵn) với `id, groupId, actorId, actorName, action, targetType, targetId, targetLabel, createdAt`. Index `(groupId, createdAt, id)`.

### 2.3 Bảng xoá (stage-1)

- **Blog, BlogMedia, BlogTag, ...** — xoá toàn bộ (D3).
- **Admin plane tables** — xoá nếu có.
- **Verification** — xoá (D11, email verification pending).
- **pinnedMemberId** — **GIỮ** (D16 snapshot semantics). Chỉ đổi ý nghĩa: lưu photoId tại thời điểm pin.

### 2.4 Migration order

1. Add new columns (nullable) → backfill → NOT NULL.
2. Create new tables (Album, Photo, ActivityLog).
3. Drop blog/admin tables (sau khi code removed).
4. Drop isLeader column (sau khi code removed).

## 3. API endpoint inventory

### 3.1 Auth (existing + new)

| Method | URL | Auth | Request | Response `data` | Notes |
|---|---|---|---|---|---|---|
| POST | /auth/register | Public | `{ fullName, email, password }` + `?token=` | `{ user, tokens }` (+ `group` if invite) | join invite → VIEWER; without token → create own tree OWNER (409 if exists) |
| POST | /auth/login-base | Public | `{ email, password }` | `{ user, tokens }` | identical 401 for unknown/wrong |
| POST | /auth/login-google | Public | `{ token }` | `{ user, tokens }` | |
| GET | /auth/me | Cookie | — | `{ user: { id, email, fullName, hasGroup, groupId, groupName, groupRole } }` | **audit**: cần hasGroup/groupId/groupName/email/groupRole |
| POST | /auth/forgot-password | Public | `{ email }` | `null` (always 200) | new endpoint, no enumeration |
| POST | /auth/reset | Public | `{ password, token }` | `null` | consumes token (one-time), revokes all sessions |
| POST | /auth/change-password | Cookie | `{ oldPassword, newPassword }` | `null` | |
| POST | /auth/change-email | Cookie | `{ newEmail, password }` | `{ success }` | revokes other sessions |
| POST | /auth/unlink-provider | Cookie | `{ provider }` | `null` | |
| POST | /auth/link-google | Cookie | `{ token }` | `null` | |
| POST | /auth/verify-password | Cookie | `{ password }` | `{ valid }` | |
| POST | /auth/verify-google | Cookie | `{ token }` | `{ valid }` | |
| DELETE | /auth/account | Cookie | `{ password? }` | `{ success }` | transfer ownership to closest remaining member (owner -> next by list order); if only 1 member remains, reject (409 `LAST_MEMBER`); revoke sessions |
| POST | /auth/logout | Cookie | — | `null` | |
| POST | /auth/refresh | Public | cookie refresh_token | `{ tokens }` | |

### 3.2 User

| Method | URL | Auth | Request | Response |
|---|---|---|---|---|
| GET | /users/:id | Cookie | `?type=self\|target` | `{ id, fullName, avatar, email, providers[], userProfile, groups, invites }` |
| PATCH | /users/:id | Cookie | multipart: `fullName`, `avatar` (file) | updated profile |
| GET | /users/:id/auth-providers | Cookie | — | `[{ id, provider }]` |
| GET | /users/:id/auth-logs | Cookie | `?page&limit` | `{ data, pagination }` |
| POST | /users/:id/change-email | Cookie | `{ newEmail, password }` | `{ success, message }` (alias /auth/change-email) |

### 3.3 Group-family

| Method | URL | Auth | Request | Response |
|---|---|---|---|---|
| POST | /group-family | Cookie | `{ name, role }` (role ignored → OWNER) | `{ id, name, role: "OWNER" }` |
| GET | /group-family/:groupId | Cookie | — | `{ group: { id, name, role } }` (role = caller's) |
| PATCH | /group-family/:groupId | Cookie | `{ name? }` | updated group |
| DELETE | /group-family/:groupId | Cookie (OWNER) | — | `null` |
| POST | /group-family/join | Cookie | `?token=` | `{ id, groupId, memberId, role: "VIEWER" }` |
| PATCH | /group-family/:groupId/transfer-ownership | Cookie (OWNER) | `{ memberId }` | `{ groupId, ownerId }` |
| PATCH | /group-family/:groupId/pin | Cookie (self only) | `{ memberId, photoId }` | `{ memberId, photoId }` |
| GET | /group-family/mine | — | — | **REMOVED** (D14: 1 account 1 group) |

### 3.4 Group-member

| Method | URL | Auth | Request | Response |
|---|---|---|---|---|
| PATCH | /group-member/:membershipId | Cookie (OWNER) | `{ role }` (EDITOR/VIEWER; OWNER → 400) | `{ membershipId, role }` |
| PATCH | /group-member/:groupId/change-leader | Cookie (OWNER) | `{ memberId }` | `{ ... }` |
| DELETE | /group-member/:groupId/:memberId | Cookie (OWNER) | — | `null` |

> **Shape alignment (flat):** `GET /group-family/:groupId` trả `groupMembers` theo shape **flat** (canonical FE contract): `{ membershipId, userId, name, role, pinnedMemberId }`. Backend hiện trả nested (`member.userProfile.{id,userId,fullName,avatar}` + `is*Leader` + không có `membershipId`) → cần align về flat hoặc FE adapter. Drop field `is*Leader` (F5).

### 3.5 Family (tree)

| Method | URL | Auth | Request | Response |
|---|---|---|---|---|
| GET | /family/:groupId | Cookie | — | `{ id, groupId, members, relationships, generation, positions }` |
| GET | /family/:groupId/members?q= | Cookie | query `q` | `ITreeMember[]` |
| PATCH | /family/:groupId/members/:memberId/photo | Cookie (EDITOR/OWNER) | `{ photoId }` | `{ memberId, photoId }` |
| POST | /family/:groupId/changes | Cookie | `{ familyId, baseGeneration, operations }` | `{ generation, idMap, tree }` or 409 `{ currentGeneration, errors: { generation: ["STALE_GENERATION"] } }` |

### 3.6 Invite

| Method | URL | Auth | Request | Response |
|---|---|---|---|---|
| POST | /invite | Cookie (non-VIEWER) | `{ groupId }` | `{ token, expiresAt, inviteUrl }` (or `inviteLink`) |
| GET | /invite/:token | Public | path | `{ token, status, groupName, inviterName, role, expiresAt, groupId }` |
| POST | /group-family/join | Cookie | `?token=` | `{ id, groupId, memberId, role }` |

### 3.7 Photos/Albums

| Method | URL | Auth | Request | Response |
|---|---|---|---|---|
| GET | /albums | Cookie | `?groupId` | `Album[]` |
| GET | /albums/:id | Cookie | — | `{ ...album, photos }` |
| POST | /albums | Cookie | `{ groupId?, name, description? }` | `Album` |
| DELETE | /albums/:id | Cookie | — | `null` (photos unlinked) |
| POST | /photos/upload | Cookie | `{ groupId?, albumId?, url? }` | `Photo` (mock URL) |
| PATCH | /photos/:id | Cookie | `{ hidden? }` | `Photo` |
| DELETE | /photos/:id | Cookie | — | `Photo` (soft, sets deletedBy/deletedAt) |
| POST | /photos/:id/restore | Cookie | — | `Photo` |
| DELETE | /photos/:id/permanent | Cookie | — | `null` |
| PATCH | /photos/:id/assign | Cookie | `{ memberId }` | `{ photoId, memberId }` |
| GET | /groups/:groupId/trash (or /trash) | Cookie | `?deleter=me\|all` | `{ items, nextCursor }` |
| DELETE | /trash/:photoId | Cookie | — | `null` |

### 3.8 Events

| Method | URL | Auth | Request | Response |
|---|---|---|---|---|
| GET | /events | Cookie | `?groupId, from, to, page, limit` | `Event[]` |
| GET | /events/:id | Cookie | — | `Event` |
| POST | /events | Cookie | `{ groupId?, title, description?, type?, startTime, endTime, isRecurring?, recurrence?, location?, allDay?, familyMemberId? }` | `Event` |
| PATCH | /events/:id | Cookie | partial | `Event` |
| DELETE | /events/:id | Cookie | — | `null` |
| GET | /events/:id/instances | Cookie | `?from&to` | `EventInstance[]` |
| PATCH | /events/:id/instances/:instanceId | Cookie | `{ status? }` | `EventInstance` |

### 3.9 Activity

| Method | URL | Auth | Request | Response |
|---|---|---|---|---|
| GET | /groups/:groupId/activity | Cookie | `?cursor, limit, action, targetType, from, to` | `{ items: Activity[], nextCursor }` |

- VIEWER → 403.
- Cursor = `"<createdAt>|<id>"`, newest first.

### 3.10 Notifications

Existing: `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`.

## 4. Authz rules (assertCan)

- Every service method receiving `userId` must call `MembershipService.assertCan(userId, groupId, level)` where level ∈ { VIEWER, EDITOR, OWNER }.
- VIEWER: read-only (tree, photos, events, activity read? activity is EDITOR+).
- EDITOR: read + write tree/members/relations/layout, create events, create invites, edit own media.
- OWNER: all + role change, transfer ownership, delete group, restore others' trash.
- Media ownership (D15): edit/delete/restore media = owner OR group OWNER. Not "any group member".

## 5. Audit logging

- Every write operation (including LAYOUT_SAVE, MEMBER_UPDATE status tag, delete) must write ActivityLog in same `$transaction`.
- ActivityLog fields: actorId, actorName, action, targetType, targetId, targetLabel, createdAt.
- Soft-delete FamilyMember is technical precursor to audit; keep.

## 6. Response envelope

- All success: `{ success: true, code, message, data }`.
- All errors: `{ success: false, code, message, errors? }` via ServiceError.
- Prisma errors mapped centrally in `src/common/errors/prisma-errors.ts`.

## 7. Backend audit items (from FE contracts)

| Item | Contract file | Action |
|---|---|---|
| `GET /auth/me` should return `hasGroup, groupId, groupName, email, groupRole` | auth.md | Extend response |
| Register with invite should return `data.group = { id, name, role }` | auth.md | Extend response |
| `GET /family/:groupId` should return `generation` + `positions` | family.md | Add fields |
| `GET /group-family/:groupId` should return `role` of caller | family.md | Add field |
| `POST /family/:groupId/changes` endpoint (batch write) | family.md | New |
| `GET /family/:groupId/members?q=` search | family.md | New |
| `PATCH .../photo` assign photo | family.md | New |
| `PATCH /group-member/:id` role (OWNER not allowed via dialog) | group.md | Verify whitelist DTO (role field) |
| `POST /group-family` 409 should carry `existingGroupId/Name` | group.md | Extend error data |
| `groupMembers` shape: backend nested vs FE flat | group.md | Align to flat OR add adapter |
| Drop `isLeader` from backend response | group.md | Remove from select |
| `POST /invite` create (backend returns `inviteLink` only) | invite.md | Align field name (`inviteUrl` vs `inviteLink`) |
| Soft-delete + restore photos (trash) | photos.md | New endpoints |
| Activity list endpoint | activity.md | New |
| Delete account transfers ownership | user.md | Implement |
| Delete account when last member | user.md | Reject (409 `LAST_MEMBER`) — cannot delete if only 1 member remains |

## 8. Implementation order (suggested)

1. Schema migrations (2.1-2.4).
2. Auth additions (forgot-password, reset, change-email, delete-account, me extension).
3. User profile endpoints.
4. Group-family extensions (transfer-ownership, pin, role field).
5. Family batch changes endpoint + generation/positions.
6. Photos/Albums module.
7. Events (already exists; verify).
8. Activity endpoint.
9. Invite create.
10. Notifications (exists).

## 9. Verification

- Unit tests per module (jest).
- E2E tests with live PostgreSQL (existing suite).
- FE mock swap: set `FEATURE_WIREFRAME_MOCKS=0`, run FE against real BE, verify all tabs.
- Check F1-F7 invariants (no localId in payloads, no isLeader reads, etc.).
