# Plan 3a — Secondary Tabs (Ảnh, Sự kiện, Lịch sử, Thùng rác) — Design

**Status:** draft for approval
**Spec authority:** `docs/planing-refactor-fe/05-pham-vi-tiem-do.md` (F1–F7), `docs/plans/2026-11-14-frontend-mock-first-implementation.md` (mock-first contract), wireframes `s10/s11/s12/s13`.

## Goal

Deliver the four secondary group tabs as first-class routes with mock-first data, contract docs for backend, and no dead links (F6). Reuse existing events components.

## Non-goals

- Account/profile (Plan 3b).
- Backend implementation (only contract docs here).
- Stage-1 SaaS shell cleanup.

## Approaches considered

- **A — Separate route per tab under `/group/*`** (recommended): `/group/photos`, `/group/events`, `/group/activity`, `/group/trash`, sharing `group/layout.tsx` sidebar. Deep-linkable, F6-safe, matches wireframe sidebar.
- **B — Single `/group?tab=`**: simpler but no deep links, sidebar active-state awkward.
- **C — Tabs component inside `/group`**: loses URL state, harder to test.

Pick A.

## Routes & permissions

- All under existing `group/layout.tsx` (sidebar). Each page is a server component reading `groupId` from searchParams (same pattern as `/group`), redirecting to `/invite` when no tree.
- Role gating: VIEWER sees all tabs (read). Edit affordances gated by role/ownership per wireframe (media owner, event creator, owner-only trash restore-of-others).
- Sidebar active state via `usePathname` in sidebar client.

## Feature scope

1. **Ảnh (photos/albums)** — list albums (grid), open album dialog with photos, create album, upload photo (mock), assign photo to member (reuses pin snapshot flow), delete album (album only, photos remain), hide/show photo. Permissions: edit by media owner.
2. **Sự kiện (events)** — dedicated list route reusing `EventCalendar`, `EventForm`, `DayEventsDialog`. Create/edit/cancel instance/delete. Permission: creator + owner.
3. **Lịch sử thay đổi (activity)** — cursor-paginated list filtered by action/target type. Read-only. Permission: EDITOR/OWNER (VIEWER sees nothing or read-only? Wireframe shows in sidebar for all; keep read for all members).
4. **Thùng rác (trash)** — photos only, grouped by deleter; owner can view others' trash but only restore own. Restore + permanent delete.

## Mock-first contract

New mock handlers + contract docs:
- `docs/contracts/photos.md` (albums + photos + assign)
- `docs/contracts/events.md` (already backend exists; document FE usage + mock)
- `docs/contracts/activity.md` (new endpoint needed)
- `docs/contracts/trash.md` (new endpoint needed)

Mock DB: extend `mockDb` with `albums`, `photos`, `events` (reuse existing events mock? none yet — add), `activity`, `trash`. Seed data for `grp_demo`.

## Non-goals / deferred

- Real backend endpoints for activity/trash/albums (contract only).
- Account (Plan 3b).
- File upload (mock returns fake URL).

## Decisions (approved by user)

1. **Events**: move calendar + day dialog fully to `/group/events`; remove from `/group` tree page.
2. **Activity**: tab hidden for VIEWER (route returns 403/redirect to tree for VIEWER).
3. **Trash**: photos only.

## Status

Approved. Next: `writing-plans` to produce implementation plan.