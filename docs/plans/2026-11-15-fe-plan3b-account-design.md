# Plan 3b — Account (Profile) Design

**Status:** draft for approval
**Spec authority:** `docs/planing-refactor-fe/05-pham-vi-tiem-do.md` (F1–F7), wireframe `s17-profile.html`, `docs/plans/2026-11-14-frontend-mock-first-implementation.md`.

## Goal

Deliver the account/profile page (`/user/profile`) per wireframe s17: edit display name + avatar, view group info, create invite link, manage members (role change + transfer ownership), delete account (type `XOACUATKHOAN`). Mock-first with contract docs for backend.

## Non-goals

- Password change (already `/user/secure`, Plan 1).
- Email verification flow beyond mock.
- Stage-1 cleanup.

## Approaches

- **A — Enhance existing `/user/profile` page** (recommended): reuse route, build cards. Reuse existing auth actions (changeEmail, deleteAccount, verifyPassword, verifyGoogle, unlinkProvider, linkGoogle) and group-member/group-family actions.
- **B — New route `/user/account`**: duplicates, violates F6 (dead route risk).

Pick A.

## Scope

1. **Account card**: avatar (change avatar → upload mock, note: does not change pinned photo on tree), display name edit + save, password link to `/user/secure`.
2. **Group card**: tree name, role, member count (read-only from getFamilyTree/getDetailGroup).
3. **Invite card**: create link (`POST /invite`), copy, expiry 7 days, preview link. Reuse invite mock.
4. **People table**: list members (from group detail), change role (editor/viewer), transfer ownership (checkbox ack + confirm).
5. **Delete account card**: type `XOACUATKHOAN` to enable; on submit calls deleteAccount action, clears cookies, redirects to `/`.

## Mock-first

New/extended mocks + contracts:
- `user.mock.ts`: `PATCH /users/:id` (name, avatar), `POST /users/:id/change-email` (mock), `GET /users/:id/auth-providers`, `DELETE /auth/account`.
- `invite.mock.ts`: extend with `POST /invite` (create) returning `{ token, expiresAt }`.
- Contracts: `docs/contracts/user.md`, extend `docs/contracts/invite.md` with create.

Reuse existing: group-member update role, group-family transfer-ownership, getDetailGroup.

## Decisions (approved by user)

1. Avatar upload: mock returns fake URL, stores on user; pinned photo on tree unchanged.
2. Delete account: transfer group ownership to closest remaining member (owner → next member by list order); if none, group orphaned (backend audit item).
3. Invite creation: any non-VIEWER group member can create (VIEWER cannot). Perm `invite.create` granted to OWNER+EDITOR.

## Status

Approved. Next: writing-plans.