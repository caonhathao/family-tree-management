# Plan 3a — Secondary Tabs (Ảnh, Sự kiện, Lịch sử, Thùng rác) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Deliver four secondary group tabs as first-class routes with mock-first data, contract docs for backend, no dead links (F6). Move events calendar fully to events tab; hide activity for VIEWER; trash photos only.

**Architecture:** Separate route per tab under `/group/*` sharing `group/layout.tsx` sidebar. Each page is a server component reading `groupId` from searchParams (same pattern as `/group`), redirecting to `/invite` when no tree. Mock handlers registered in `installWireframeMocks()` with seeded data; contract docs under `docs/contracts/`.

**Tech Stack:** Next 16 App Router, React 19, Redux Toolkit, shadcn/ui, Tailwind v4, vitest, mock-first seam (`apiRequest` + registry).

**Spec:** `docs/plans/2026-11-15-fe-plan3a-secondary-tabs-design.md`

## Global Constraints

- F1 no `localId`/`clientRef` in payloads; F2 no derived values; F3 all URLs from `API_PREFIX` in `api-client.lib.ts`; F4 If-Match+409 surfaced; F5 no UI reads of `isLeader`/`user.role`/ADMIN (pinnedMemberId+photoId=F5b); F6 no dead routes/menus; F7 every account leads to exactly 1 tree.
- All UI text Vietnamese; code/commits English.
- Mock-first: handlers pure, no env reads; `success:false` → `ServiceError` with code+errors; contracts doc per domain.
- Gate order per task: `prettier --check` (touched) → `lint` → `tsc --noEmit` → `test` in `project/frontend/`.
- Commit after each task; subagent self-review with caveman-review (max 3 rounds).

## Review Focus

1. Route permission: VIEWER must not see activity tab or its data; events/photos read for all, edit gated by ownership.
2. Cursor pagination on activity must not duplicate/skip items across pages.
3. Trash restore must only restore own deletions for non-owner; owner restoring others' items forbidden.
4. Album delete must not delete photos (photos remain, unlinked).
5. Mock handlers must not leak into real-mode bundle (dynamic import in proxy already; http.client seam lazy).

---

### Task 1: Mock DB seed + photo/album mock handlers + contract doc

**Files:**
- Modify: `src/mocks/wireframe/db.ts`
- Create: `src/mocks/wireframe/photos.mock.ts`
- Modify: `src/mocks/wireframe/index.ts` (register)
- Create: `docs/contracts/photos.md`
- Test: `src/mocks/wireframe/photos.mock.test.ts`

**Interfaces:**
- Produces: `MockAlbum { id, groupId, name, description?, createdBy, createdAt, photoIds[] }`, `MockPhoto { id, groupId, albumId?, url, hidden, ownerId, deletedBy?, deletedAt?, pinnedMemberId? }`, handlers `GET /albums`, `GET /albums/:id`, `POST /albums`, `DELETE /albums/:id`, `POST /photos/upload`, `PATCH /photos/:id` (hide), `DELETE /photos/:id` (soft), `POST /photos/:id/restore`, `DELETE /photos/:id/permanent`, `PATCH /photos/:id/assign` (memberId).
- Consumes: `mockDb`, `nextId`, `resolveUserId`, `mockUserIdFromToken`, `API_PREFIX`.

- [ ] **Step 1: Write failing tests** in `photos.mock.test.ts`: list albums for grp_demo returns seed albums; create album adds; delete album keeps photos; soft-delete photo appears in trash; restore removes from trash; assign photo sets pinnedMemberId on tree member.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** seed 2 albums + 4 photos in `resetMockDb`; handlers; register in index. Write `docs/contracts/photos.md` with request/response tables and backend-status column.
- [ ] **Step 4: Run → PASS.** Gate: prettier/lint/tsc/test.
- [ ] **Step 5: Commit** `feat(mocks): photo/album handlers and contract`.

---

### Task 2: Activity mock handlers + contract doc

**Files:**
- Create: `src/mocks/wireframe/activity.mock.ts`
- Modify: `src/mocks/wireframe/index.ts`
- Modify: `src/mocks/wireframe/db.ts` (seed activity entries)
- Create: `docs/contracts/activity.md`
- Test: `src/mocks/wireframe/activity.mock.test.ts`

**Interfaces:**
- Produces: `MockActivity { id, groupId, actorId, actorName, action, targetType, targetId, targetLabel, createdAt, cursor }`, handler `GET /groups/:groupId/activity?cursor=&limit=&action=&targetType=` returning `{ items, nextCursor }`.

- [ ] **Step 1: Write failing tests**: seed activity list; cursor pagination returns next page without duplicates; filter by action.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** seed 12 entries across actions/targets; cursor = createdAt+id; register; contract doc.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(mocks): activity handlers and contract`.

---

### Task 3: Trash mock handlers (photos only) — included in photos.mock.ts

**Files:**
- Modify: `src/mocks/wireframe/photos.mock.ts` (trash list handler)
- Test: add cases to `photos.mock.test.ts`

**Interfaces:**
- Produces: `GET /groups/:groupId/trash?deleter=me|all` returning soft-deleted photos with deleter info; `DELETE /trash/:photoId` permanent (owner or deleter).

- [ ] **Step 1: Write failing tests**: list trash shows soft-deleted photos; non-owner cannot restore others'; permanent delete removes from db.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement**.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(mocks): trash handlers`.

---

### Task 4: Events mock handlers + contract doc

**Files:**
- Create: `src/mocks/wireframe/events.mock.ts`
- Modify: `src/mocks/wireframe/index.ts`
- Modify: `src/mocks/wireframe/db.ts` (seed events)
- Create: `docs/contracts/events.md`
- Test: `src/mocks/wireframe/events.mock.test.ts`

**Interfaces:**
- Produces: `MockEvent { id, groupId, title, description?, location?, startAt, endAt?, allDay, familyMemberId?, createdBy, createdAt }`, handlers `GET /events?groupId=`, `GET /events/:id`, `POST /events`, `PATCH /events/:id`, `DELETE /events/:id`, `GET /events/:id/instances`, `PATCH /events/:id/instances/:instanceId`.

- [ ] **Step 1: Write failing tests**: list events for group; create; update; delete; instances.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** seed 5 events; register; contract doc.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(mocks): events handlers and contract`.

---

### Task 5: API client entries for new domains

**Files:**
- Modify: `src/lib/api/api-client.lib.ts`
- Test: `src/lib/api/api-client.test.ts` (extend)

**Interfaces:**
- Produces: `apiClient.photos.*`, `apiClient.albums.*`, `apiClient.activity.*`, `apiClient.trash.*` (events already present). All URLs `${API_PREFIX}/...`.

- [ ] **Step 1: Write failing test** asserting new entries exist and start with `/api`.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** entries.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(api): client entries for photos/activity/trash`.

---

### Task 6: Sidebar active state + tab route scaffolding

**Files:**
- Modify: `src/app/group/_components/sidebar/sidebar-group-client.tsx`
- Create: `src/app/group/photos/page.tsx`
- Create: `src/app/group/events/page.tsx`
- Create: `src/app/group/activity/page.tsx`
- Create: `src/app/group/trash/page.tsx`
- Test: `src/app/group/tab-routes.test.tsx`

**Interfaces:**
- Each page: server component, reads `groupId` from searchParams, redirects to `/invite` if no tree; renders placeholder + group id; activity page returns 403/redirect for VIEWER.

- [ ] **Step 1: Write failing tests** for redirect behavior and VIEWER gating on activity.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** pages + active sidebar (usePathname highlight).
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(group): tab routes and sidebar active state`.

---

### Task 7: Photos tab UI

**Files:**
- Create: `src/app/group/_components/photos/photos-page.tsx`
- Create: `src/app/group/_components/photos/album-grid.tsx`
- Create: `src/app/group/_components/photos/album-dialog.tsx`
- Create: `src/app/group/_components/photos/photo-upload.tsx`
- Modify: `src/app/group/photos/page.tsx` (wire)
- Test: `src/app/group/_components/photos/photos-page.test.tsx`

- [ ] **Step 1: Write failing tests** for album grid render, open dialog, create album form, upload, assign, delete album keeps photos.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement**.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(group): photos tab UI`.

---

### Task 8: Events tab UI (move calendar here)

**Files:**
- Create: `src/app/group/_components/events/events-page.tsx`
- Modify: `src/app/group/events/page.tsx` (wire)
- Modify: `src/app/group/_components/group-content.tsx` (remove calendar widget)
- Test: `src/app/group/_components/events/events-page.test.tsx`

- [ ] **Step 1: Write failing tests** for calendar render, create event, day dialog.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** move `EventCalendar`/`DayEventsDialog`/`EventForm`; remove from tree page.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(group): events tab UI`.

---

### Task 9: Activity tab UI

**Files:**
- Create: `src/app/group/_components/activity/activity-page.tsx`
- Create: `src/app/group/_components/activity/activity-list.tsx`
- Modify: `src/app/group/activity/page.tsx` (wire)
- Test: `src/app/group/_components/activity/activity-page.test.tsx`

- [ ] **Step 1: Write failing tests** for list render, cursor load-more, filter, VIEWER redirect.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement**.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(group): activity tab UI`.

---

### Task 10: Trash tab UI

**Files:**
- Create: `src/app/group/_components/trash/trash-page.tsx`
- Modify: `src/app/group/trash/page.tsx` (wire)
- Test: `src/app/group/_components/trash/trash-page.test.tsx`

- [ ] **Step 1: Write failing tests** for trash list, restore own, owner view others, permanent delete.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement**.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(group): trash tab UI`.

---

### Task 11: Gates + smoke + ledger

**Files:**
- Modify: ledger `progress.md`
- No src changes unless gate fix.

- [ ] **Step 1: Run full gate** prettier/lint/tsc/test/build.
- [ ] **Step 2: Browser smoke** each tab renders, no console errors (except pre-existing).
- [ ] **Step 3: Append ledger** Plan 3a complete.
- [ ] **Step 4: Commit** `chore(group): plan3a verification gates`.

## Review Focus mapping

- RF1 (permissions) → Tasks 6, 7, 9.
- RF2 (cursor pagination) → Task 9.
- RF3 (trash restore ownership) → Task 10.
- RF4 (album delete keeps photos) → Task 7.
- RF5 (mock bundle isolation) → Task 1 (register in index, proxy dynamic import already).