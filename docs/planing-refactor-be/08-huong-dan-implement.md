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

## 2. DB schema (actual — `project/backend/prisma/schema`)

> Schema hiện tại dùng mô hình **Tree/Node** (thay cho Family/FamilyMember cũ) + **Group/GroupMember** + **User/Auth/Account**. Các bảng Blog/Admin/Verification đã bị loại. `generation` có **hai nghĩa khác nhau** — xem 2.6.

### 2.1 Tree / Node / Relationship

- **Tree** (table `tree`): `id, name, description, lineageType (enum PATRIARCHAL/MATRIARCHAL/OTHER, default PATRIARCHAL), ownerId (→ User), nodes, createdAt, updatedAt, groupId (unique → Group)`. Index `ownerId`.
- **Node** (table `node`): `id, treeId, userId? (gán user vào node), fullName, status (ACTIVE/UNKNOWN, default ACTIVE), gender (MALE/FEMALE/OTHER), dateOfBirth?, dateOfDeath?, isAlive (default true), photoId? (→ Photo), generation (Int), position (Json?), relationshipsFrom/To, createdAt, updatedAt`. Index `treeId`, `fullName`.
  - `Node.generation` = **thế hệ trong cây** (độ sâu BFS từ node gốc), server tính; node trong chu trình → `0` + log cảnh báo, không throw (D10).
  - `Node.position` = tọa độ layout của node (Json nullable); server auto-arrange nếu null.
- **Relationship** (table `relationship`): `id, treeId, fromNodeId (→ Node), toNodeId (→ Node), type (PARENT/SPOUSE/CHILD), createdAt, updatedAt`. Unique `[fromNodeId, toNodeId, type]`. Index `treeId`.
  - Client gửi 1 chiều; server sinh chiều đối (D9). SPOUSE = cặp (sort 2 id).

### 2.2 Group / GroupMember

- **Group** (table `group_family`): `id, name, ownerId (→ User), description?, tree? (1-1), createdAt, updatedAt, groupMembers, invites, albums, events, groupNotifications`.
- **GroupMember** (table `group_member`): `id, role (MEMBER_ROLE OWNER/EDITOR/VIEWER, default OWNER), groupId (→ Group), memberId (→ User), pinnedMemberId? (Uuid, không FK), createdAt, updatedAt`. Unique `[memberId, groupId]`. Index `[memberId, groupId]`.
  - Bỏ `isLeader` (F5); role lấy từ member.
  - `Group.ownerId` mới (thay cho isLeader).
  - `pinnedMemberId` snapshot semantics (D16): lưu memberId tại thời điểm pin; ảnh snapshot lưu ở `Node.photoId`.

### 2.3 User / Auth / Account

- **User** (table `user`): `id, email (unique), emailVerified (default false), createdAt, updatedAt, role (USER_ROLE ADMIN/USER, default USER), accounts, userProfile, albums, events, activityLogs, groupNotifications, emailLogs, groupMembers, sentInvites, sessions, groups`. Index `email`.
- **Account** (table `account`): `id, userId (→ User), password?, email?, createdAt, updatedAt, authProvider (AuthProvider?)`. Index `userId`, `email`.
- **UserProfile** (table `user_profile`): `id, userId (unique → User), fullName, memorableName?, address?, dateOfBirth?, avatar?, biography?, gender (GENDERS MALE/FEMALE/UNKNOWN, default UNKNOWN), createdAt, updatedAt`.
- **Session** (table `session`): `id, expiresAt, token (unique), ipAddress?, userAgent?, impersonatedBy?, createdAt, updatedAt, userId (→ User)`. Index `userId`.
- **AuthProvider** (table `authProvider`): `id, provider (USER/GOOGLE/GITHUB), createdAt, updatedAt?, accountId (unique → Account)`. Unique `[accountId, provider]`. Index `accountId`.
- **AuthLog** (table `auth_log`): `id, userId, accountId, ipAddress?, userAgent?, type (AUTH_TYPE LOGIN/REGISTER/PASSWORD), authBy (PROVIDERS), createdAt`. Index `accountId`.
- Không có bảng Verification (D11); không có blog/admin plane (D3).

### 2.4 Media (Album / Photo / Video)

- **Album** (table `album`): `id, groupId (→ Group), title, description?, createdBy (→ User), creator, photos, videos, group?, createdAt, updatedAt, deletedAt?` (soft delete). Index `groupId`.
- **Photo** (table `photo`): `id, albumId (→ Album, NOT NULL), album, imageUrl, takenAt (String), locationName?, description?, nodes (Node[]), createdAt, updatedAt, deletedAt?` (soft delete). Index `albumId`.
  - Không có `groupId/ownerId/hidden/deletedBy` trên Photo. Soft-delete qua `deletedAt`; trash = `Photo WHERE deletedAt IS NOT NULL`.
  - `Album.delete` hiện cascade xoá Photo (schema `onDelete: Cascade`); nếu muốn giữ photo và unlink cần migration `albumId` nullable + `onDelete: SetNull`.
- **Video** (table `video`): `id, albumId (→ Album, NOT NULL), album, videoUrl, takenAt (String), locationName?, description?, createdAt, updatedAt, deletedAt?`. Index `albumId`.

### 2.5 Activity / Event / Invite / Notification

- **ActivityLog** (table `activity_log`): `id, groupId, actorId (→ User, onDelete NoAction), actorName, action (String), actionType (ACTION_TYPE UPDATE/DELETE/NEW), targetId, targetLabel, target (TARGET_TYPE ALBUM/FAMILY/EVENT_FAMILY/EVENT_SELF/USER), content, createdAt`. Index `[groupId, createdAt, id]`.
- **Event** (table `event`): `id, groupId (→ Group), title, description?, type (EVENT_TYPE DEATH_ANNIVERSARY/BIRTHDAY/WEDDING/OTHER, default OTHER), startTime (Timestamp(3)), endTime (Timestamp(3)), isRecurring (default false), recurrence (EventRecurrence?), createBy (→ User), creator, instances, groupNotifications, emailLogs, createdAt, updatedAt`. Index `[groupId, startTime]`, `[startTime]`.
- **EventRecurrence** (table `event_recurrence`): `id, eventId (unique → Event), freq (DAILY/WEEKLY/MONTHLY), interval (default 1), endsAt?, count?, createdAt, updatedAt`.
- **EventInstance** (table `event_instance`): `id, eventId (→ Event), startTime (Timestamp(3)), endTime (Timestamp(3)), status (SCHEDULED/ONGOING/COMPLETED/CANCELLED/SKIPPED, default SCHEDULED), groupNotifications, emailLogs, createdAt, updatedAt`. Unique `[eventId, startTime]`. Index `[startTime, status]`, `[endTime, status]`.
- **Invite** (table `invite`): `id, token (unique), groupId (→ Group), senderId (→ User), targetId? (Uuid, không FK), expiresAt, createdAt, group, sender`. Index `token`. Không có cột status — status suy ra (hết hạn/đã dùng).
- **GroupNotification** (table `group_notification`): `id, userId (→ User), groupId? (→ Group), eventId? (→ Event), eventInstanceId? (→ EventInstance), title, content, type (NOTIFICATION_TYPE NEW/UPDATE/DELETE/OTHER), isRead (default false), link?, createdAt`. Index `[userId, isRead]`, `[groupId]`, `[userId, createdAt]`.
- **EmailLog** (table `email_log`): `id, userId (→ User), eventId (→ Event), eventInstanceId (→ EventInstance), kind (TODAY/REMINDER), to, subject, status (SENT/FAILED), error?, sentAt?, createdAt`. Unique `[eventInstanceId, userId, kind]`. Index `[userId, kind]`, `[eventInstanceId, kind]`.

### 2.6 `generation`: thế hệ node vs phiên bản dữ liệu (D10)

- `Node.generation` (Int) = **thế hệ trong cây** (tree level), server tính bằng BFS từ node gốc; node trong chu trình → `0` + log `MEMBER_GENERATION_RECOMPUTED`, không throw. **Không bao giờ nằm trong DTO/payload** (F2).
- `generation` trong `GET /family/:groupId` (và `baseGeneration`/`generation` trong `/changes`) = **phiên bản dữ liệu** (optimistic concurrency), không phải thế hệ. Nguồn sự thật là server.
- Hai khái niệm cùng tên nhưng khác nghĩa; backend phải đặt tên rõ ràng trong code (gợi ý: `Node.generation` giữ nguyên; data version lưu ở `Tree.version` (hoặc `Group.version`) — **schema hiện chưa có cột này**, cần migration bổ sung `version Int @default(0)`).
- `Node.position` (Json?) = layout từng node; `positions` trong `GET /family/:groupId` là aggregate `{ nodeId: { x, y } }` (Record) từ các `Node.position`.

### 2.7 Migration order (cập nhật theo schema thực)

1. Thêm cột `Tree.version Int @default(0)` (data version) + backfill 0 → NOT NULL. (Node.generation/position đã có.)
2. Tạo/đồng bộ bảng mới: Album, Photo, Video, ActivityLog, Event*, Invite (đã có trong schema).
3. Drop bảng cũ `Family`/`FamilyMember` (đã thay bằng Tree/Node/Relationship) sau khi code migrated.
4. Drop blog/admin/verification tables (D3, D11).
5. Drop `isLeader` (đã bỏ trong schema mới).
6. (Tùy chọn) `Photo.albumId` nullable + `onDelete: SetNull` nếu muốn album delete không xoá photo; `Photo.hidden` boolean nếu cần toggle ẩn (hiện chưa có).

## 3. API endpoint inventory

### 3.1 Auth (existing + new)

| Method | URL | Auth | Request | Response `data` | Notes |
|---|---|---|---|---|---|
| POST | /auth/register | Public | `{ fullName, email, password }` + `?token=` | `{ user, tokens }` (+ `group` if invite) | join invite → VIEWER; without token → create own tree OWNER (409 if exists) |
| POST | /auth/login-base | Public | `{ email, password }` | `{ user, tokens }` | identical 401 for unknown/wrong |
| POST | /auth/login-google | Public | `{ token }` | `{ user, tokens }` | |
| GET | /auth/me | Cookie | — | `{ user: { id, email, fullName, emailVerified, hasGroup, groupId, groupName, groupRole } }` | **audit**: cần hasGroup/groupId/groupName/email/groupRole; User.role (ADMIN/USER) tách biệt groupRole |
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
| GET | /users/:id | Cookie | `?type=self\|target` | `{ id, fullName, avatar, email, emailVerified, providers[], userProfile, groups, invites }` (UserProfile: fullName, memorableName, address, dateOfBirth, avatar, biography, gender) |
| PATCH | /users/:id | Cookie | multipart: `fullName`, `avatar` (file) | updated profile |
| GET | /users/:id/auth-providers | Cookie | — | `[{ id, provider }]` |
| GET | /users/:id/auth-logs | Cookie | `?page&limit` | `{ data, pagination }` (AuthLog: type, authBy, ipAddress, userAgent, createdAt) |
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

> **Shape alignment (flat):** `GET /group-family/:groupId` trả `groupMembers` theo shape **flat** (canonical FE contract): `{ membershipId, userId, name, role, pinnedMemberId }`. Backend join User.userProfile.fullName cho `name`; drop field `is*Leader` (F5). `pinnedMemberId` từ GroupMember.

### 3.4 Group-member

| Method | URL | Auth | Request | Response |
|---|---|---|---|---|
| PATCH | /group-member/:membershipId | Cookie (OWNER) | `{ role }` (EDITOR/VIEWER; OWNER → 400) | `{ membershipId, role }` |
| PATCH | /group-member/:groupId/change-leader | Cookie (OWNER) | `{ memberId }` | `{ ... }` |
| DELETE | /group-member/:groupId/:memberId | Cookie (OWNER) | — | `null` |

### 3.5 Family (tree)

| Method | URL | Auth | Request | Response |
|---|---|---|---|---|
| GET | /family/:groupId | Cookie | — | `{ id, groupId, members, relationships, generation, positions }` |
| GET | /family/:groupId/members?q= | Cookie | query `q` | `ITreeMember[]` |
| PATCH | /family/:groupId/members/:memberId/photo | Cookie (EDITOR/OWNER) | `{ photoId }` | `{ memberId, photoId }` |
| POST | /family/:groupId/changes | Cookie | `{ familyId, baseGeneration, operations }` | `{ generation, idMap, tree }` or 409 `{ currentGeneration, errors: { generation: ["STALE_GENERATION"] } }` |

- `generation` trong GET = **data version** (Tree.version), không phải thế hệ. `positions` = `Record<nodeId,{x,y}>` aggregate từ `Node.position`.
- Mỗi member (ITreeMember) gồm: `id, fullName, gender, dateOfBirth?, dateOfDeath?, isAlive, status ("ACTIVE"|"UNKNOWN"), generation (tree level từ Node.generation), photoId? (snapshot), userId?, position?`.
- relationships: `{ id, fromNodeId (hoặc fromMemberId), toNodeId, type (PARENT/SPOUSE/CHILD) }`.
- `Node.generation` (tree level) **không** nằm trong payload ghi (F2); server tính sau mutation quan hệ.
- `POST /changes`: `baseGeneration` = data version lúc client đọc; mỗi operation bump data version + ghi ActivityLog trong cùng `$transaction` (I4/I5), kể cả `LAYOUT_SAVE`.

### 3.6 Invite

| Method | URL | Auth | Request | Response |
|---|---|---|---|---|
| POST | /invite | Cookie (non-VIEWER) | `{ groupId }` | `{ token, expiresAt, inviteUrl }` (or `inviteLink`) |
| GET | /invite/:token | Public | path | `{ token, status, groupName, inviterName, role, expiresAt, groupId }` (status suy ra từ expiresAt/used) |
| POST | /group-family/join | Cookie | `?token=` | `{ id, groupId, memberId, role }` |

### 3.7 Photos/Albums

| Method | URL | Auth | Request | Response |
|---|---|---|---|---|
| GET | /albums | Cookie | `?groupId` | `Album[]` |
| GET | /albums/:id | Cookie | — | `{ ...album, photos }` |
| POST | /albums | Cookie | `{ groupId?, name, description? }` → BE dùng `title` | `Album` |
| DELETE | /albums/:id | Cookie | — | `null` (schema hiện cascade xoá Photo) |
| POST | /photos/upload | Cookie | `{ groupId?, albumId?, url? }` | `Photo` (mock URL; `albumId` bắt buộc ở DB) |
| PATCH | /photos/:id | Cookie | `{ hidden? }` → cần cột `hidden` (hiện chưa có) | `Photo` |
| DELETE | /photos/:id | Cookie | — | `Photo` (soft, sets `deletedAt`) |
| POST | /photos/:id/restore | Cookie | — | `Photo` |
| DELETE | /photos/:id/permanent | Cookie | — | `null` |
| PATCH | /photos/:id/assign | Cookie | `{ memberId }` | `{ photoId, memberId }` (sets `Node.photoId` snapshot) |
| GET | /groups/:groupId/trash (or /trash) | Cookie | `?deleter=me\|all` | `{ items, nextCursor }` |
| DELETE | /trash/:photoId | Cookie | — | `null` |

- Shapes thực tế:
  - `Album`: `{ id, groupId, title, description?, createdBy, createdAt, updatedAt, deletedAt? }`.
  - `Photo`: `{ id, albumId, imageUrl, takenAt, locationName?, description?, nodes?, createdAt, updatedAt, deletedAt? }`.
  - `Video`: `{ id, albumId, videoUrl, takenAt, locationName?, description?, createdAt, updatedAt, deletedAt? }`.
- Khác contract FE: Photo không có `hidden/ownerId/deletedBy/pinnedMemberId` trong schema; ownership suy từ Album.createdBy/Group.ownerId. `hidden` toggle cần migration thêm cột hoặc map sang soft-delete.
- Assign photo: lưu snapshot `Node.photoId` (D16), không join avatar sống.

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

- `Event` thực tế: `{ id, groupId, title, description?, type, startTime, endTime, isRecurring, recurrence?, createBy, creator, instances, createdAt, updatedAt }` (startTime/endTime Timestamp(3)).
- `familyMemberId` chưa có trong schema Event; nếu cần gán event cho thành viên, migration thêm cột (R2.3: chỉ 1-1, không EventParticipant).

### 3.9 Activity

| Method | URL | Auth | Request | Response |
|---|---|---|---|---|
| GET | /groups/:groupId/activity | Cookie | `?cursor, limit, action, target (alias targetType), from, to` | `{ items: Activity[], nextCursor }` |

- VIEWER → 403.
- Cursor = `"<createdAt>|<id>"`, newest first.
- `Activity` item thực tế: `{ id, groupId, actorId, actorName, action, actionType (UPDATE/DELETE/NEW), target (TARGET_TYPE), targetId, targetLabel, content, createdAt }`. (Alias `targetType` giữ tương thích contract.)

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
