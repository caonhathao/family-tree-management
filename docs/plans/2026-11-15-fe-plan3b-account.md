# Plan 3b — Account (Profile) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Deliver account/profile page (`/user/profile`) per wireframe s17: edit display name + avatar, view group info, create invite link, manage members (role change + transfer ownership), delete account (type `XOACUATKHOAN`). Mock-first with contract docs.

**Architecture:** Enhance existing `/user/profile` page. Reuse existing auth/group-member/group-family/invite actions. Add user mock handlers + invite create mock. Contract docs for user and invite-create.

**Tech Stack:** Next 16 App Router, React 19, Redux Toolkit, shadcn/ui, Tailwind v4, vitest, mock-first seam.

**Spec:** `docs/plans/2026-11-15-fe-plan3b-account-design.md`

## Global Constraints

- F1 no `localId`/`clientRef` in payloads; F2 no derived values; F3 all URLs from `API_PREFIX`; F4 If-Match+409 surfaced; F5 no UI reads of `isLeader`/`user.role`/ADMIN; F6 no dead routes/menus; F7 every account leads to exactly 1 tree.
- All UI text Vietnamese; code/commits English.
- Mock-first: handlers pure, no env reads; `success:false` → `ServiceError` with code+errors; contracts doc per domain.
- Gate order: `prettier --check` (touched) → `lint` → `tsc --noEmit` → `test` in `project/frontend/`.
- Commit after each task; subagent self-review with caveman-review (max 3 rounds).

## Review Focus

1. Delete account must transfer group ownership to next member (or orphan if none) — mock + contract doc.
2. Role change must not allow changing OWNER via role dialog (only transfer ownership).
3. Invite creation restricted to non-VIEWER members.
4. Avatar change must not alter pinned photo on tree (F5b).
5. Delete account requires exact `XOACUATKHOAN` input to enable button.

---

### Task 1: User mock handlers + contract doc

**Files:**
- Create: `src/mocks/wireframe/user.mock.ts`
- Modify: `src/mocks/wireframe/db.ts` (seed user profile fields)
- Modify: `src/mocks/wireframe/index.ts` (register)
- Create: `docs/contracts/user.md`
- Test: `src/mocks/wireframe/user.mock.test.ts`

**Interfaces:**
- Produces: `MockUserProfile { id, fullName, avatar, email, providers[] }`, handlers `GET /users/:id`, `PATCH /users/:id` (name, avatar), `POST /users/:id/change-email`, `GET /users/:id/auth-providers`, `DELETE /auth/account` (transfers ownership), `GET /users/:id/auth-logs`.

- [ ] **Step 1: Write failing tests** for get profile, update name/avatar, change email, delete account transfers ownership, list providers.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** seed profile for u1/demo; handlers; register; contract doc.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(mocks): user profile handlers and contract`.

---

### Task 2: Invite create mock + contract update

**Files:**
- Modify: `src/mocks/wireframe/invite.mock.ts` (add POST /invite)
- Modify: `docs/contracts/invite.md` (add create section)
- Test: extend `src/mocks/wireframe/invite.mock.test.ts`

**Interfaces:**
- Produces: `POST /invite` body `{ groupId }` → `{ token, expiresAt, inviteUrl }`. Only non-VIEWER callers (403 for VIEWER).

- [ ] **Step 1: Write failing tests** for create invite (OWNER/EDITOR success, VIEWER 403), token format, expiry 7 days.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** handler using `nextId('inv')`, 7-day expiry, register.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(mocks): invite create handler`.

---

### Task 3: API client entries (user profile + invite create)

**Files:**
- Modify: `src/lib/api/api-client.lib.ts` (verify user.changeEmail, invite.create exist; add if missing)
- Test: extend `src/lib/api/api-client.test.ts`

**Interfaces:**
- Produces: `apiClient.user.updateUser`, `apiClient.user.getDetail`, `apiClient.user.changeEmail`, `apiClient.user.getAuthProviders`, `apiClient.user.deleteAccount`, `apiClient.invite.create`.

- [ ] **Step 1: Write failing test** asserting entries exist and start with `/api`.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** missing entries.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(api): client entries for account`.

---

### Task 4: Account card UI (avatar + display name + save)

**Files:**
- Modify: `src/app/user/profile/page.tsx` (or create `src/app/user/_components/profile-page.tsx`)
- Create: `src/app/user/_components/account-card.tsx`
- Test: `src/app/user/_components/account-card.test.tsx`

**Interfaces:**
- Consumes: `getUserDetailAction`, `updateUserAction`, auth actions.
- Produces: avatar upload (mock URL), display name edit, save button, password link to `/user/secure`, banner "avatar change does not change pinned photo".

- [ ] **Step 1: Write failing tests** for render name/email, edit name, save calls action, avatar change button, password link.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement**.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(account): account card UI`.

---

### Task 5: Group card + invite card UI

**Files:**
- Create: `src/app/user/_components/group-card.tsx`
- Create: `src/app/user/_components/invite-card.tsx`
- Modify: `src/app/user/profile/page.tsx` (wire)
- Test: `src/app/user/_components/group-card.test.tsx`, `invite-card.test.tsx`

**Interfaces:**
- Group card: tree name, role badge, member count (read-only).
- Invite card: create link button, codebox with token, copy button, preview link, expiry note. Only non-VIEWER.

- [ ] **Step 1: Write failing tests**.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement**.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(account): group and invite cards`.

---

### Task 6: People table UI (role change + transfer ownership)

**Files:**
- Create: `src/app/user/_components/people-table.tsx`
- Create: `src/app/user/_components/role-dialog.tsx`
- Create: `src/app/user/_components/transfer-dialog.tsx`
- Modify: `src/app/user/profile/page.tsx` (wire)
- Test: `src/app/user/_components/people-table.test.tsx`

**Interfaces:**
- Consumes: `getDetailGroupAction`, `updateMemberRoleAction`, `transferOwnershipAction`.
- Role dialog: editor/viewer radio, disabled for OWNER.
- Transfer dialog: checkbox ack, confirm button disabled until ack.

- [ ] **Step 1: Write failing tests** for render people, role change, transfer ownership.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement**.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(account): people table and role/transfer dialogs`.

---

### Task 7: Delete account UI

**Files:**
- Create: `src/app/user/_components/delete-account-card.tsx`
- Modify: `src/app/user/profile/page.tsx` (wire)
- Test: `src/app/user/_components/delete-account-card.test.tsx`

**Interfaces:**
- Input `XOACUATKHOAN` enables button. On submit: deleteAccount action, clear cookies, redirect `/`.

- [ ] **Step 1: Write failing tests** for disabled until match, submit calls action, redirect.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement**.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(account): delete account card`.

---

### Task 8: Gates + smoke + ledger

**Files:**
- Modify: ledger `progress.md`

- [ ] **Step 1: Run full gate** prettier/lint/tsc/test/build.
- [ ] **Step 2: Append ledger** Plan 3b complete.
- [ ] **Step 3: Commit** `chore(account): plan3b verification gates`.

## Review Focus mapping

- RF1 (delete transfer) → Task 1, 7.
- RF2 (role change no owner) → Task 6.
- RF3 (invite non-viewer) → Task 2, 5.
- RF4 (avatar not pinned) → Task 4.
- RF5 (delete confirm input) → Task 7.