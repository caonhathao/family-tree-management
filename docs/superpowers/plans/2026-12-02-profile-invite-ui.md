# Profile Invite UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle profile and invite UI to match wireframe without adding fake share features or backend changes.

**Architecture:** Keep app logic, data fetching, form behavior, account deletion, and invite API calls unchanged. Apply existing UI primitives inside `project/frontend`, add focused Vitest coverage, then update `docs/handoff-ui.md`.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, existing shadcn-style UI components, Vitest + Testing Library, pnpm.

**Spec:** `docs/superpowers/specs/2026-12-02-profile-invite-ui-design.md`

## Global Constraints

- All user-facing app text Vietnamese.
- Only modify `project/frontend/src/app/user/profile/profile-content.tsx`, `project/frontend/src/app/user/_components/invite-card.tsx`, corresponding tests, and `docs/handoff-ui.md`.
- No `/share`, no read-only share view, no revocable share links, no active-links table, no role changes/transfer, no backend API changes, no new dependencies.
- Preserve profile data behavior, avatar validation/upload behavior, `UpdateUserForm`, `DeleteAccountCard`, security links, activity summary, storage section.
- Preserve InviteCard create/copy invite behavior, `createInvite`, `/invite?token=...`, expiry display, `data-testid` names.
- Reuse `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `Badge`, `Separator`, `Button`, existing toasts.
- No changes to unrelated dirty files; commit only task-scoped files.
- `project/frontend` package manager pnpm; verification order `pnpm exec prettier --check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`.
- Playwright full flow cannot run without `@playwright/test` or `playwright` CLI and no Playwright config/e2e setup; record honestly, do not install unless asked.
- TDD: add/verify failing focused test before implementation; focused test green before focused gates.
- Existing test suite has 6 pre-existing failures because backend is not running; report unchanged baseline.

## Review Focus

- Profile still renders `UpdateUserForm`; avatar change logic and invalid-type/invalid-size behavior not removed.
- Security section still navigates to `/user/secure`; account deletion `DeleteAccountCard` remains; activity summary/storage remains.
- InviteCard still disables viewer creation; create still calls `createInvite`; copy still copies absolute `/invite?token=...`; existing test IDs remain.
- Vietnamese copy stays user-facing; no accidental English UI labels.
- No `/share`, no share/revoke API, no backend changes, no unrelated dirty-file commits.
- Existing lint/prettier style: frontend double quotes, 2-space indentation; do not alter unrelated formatting.

---

### Task 1: Restyle profile page

**Files:**
- Modify: `project/frontend/src/app/user/profile/profile-content.tsx`
- Create: `project/frontend/src/app/user/profile/profile-content.test.tsx`

**Interfaces:**
- Consumes: unchanged `ProfileContent({ data }: { data: IResponseUserDto | ApiResponse<IResponseUserDto, unknown> })`.
- Consumes: unchanged `UpdateUserForm` props `{ className, data, avatar, onAvatarCleared }`.
- Consumes: unchanged `DeleteAccountCard` no props.
- Produces: no interface changes; existing component name/default export unchanged.
- Consumes from existing UI: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `Badge`, `Separator`.

- [ ] **Step 1: Write failing test** create `profile-content.test.tsx`; render `ProfileContent` with mocked `UpdateUserForm` + `DeleteAccountCard` + `react-redux` + `next/navigation`; assert title `Hồ sơ cá nhân`, `Thông tin chung`, `Bảo mật`, `Lời mời`, `Tóm tắt hoạt động`, update form + delete card still rendered; assert no `/share`.
- [ ] **Step 2: Run test** `cd project/frontend && pnpm exec vitest run src/app/user/profile/profile-content.test.tsx`; expected FAIL because current profile lacks `Hồ sơ cá nhân` / `Lời mời`.
- [ ] **Step 3: Implement minimal restyle** only restyle `profile-content.tsx`; no profile logic changes; no new share feature.
- [ ] **Step 4: Run focused test** same command; expected PASS.
- [ ] **Step 5: Focused prettier** `cd project/frontend && pnpm exec prettier --check src/app/user/profile/profile-content.tsx src/app/user/profile/profile-content.test.tsx`; expected PASS.
- [ ] **Step 6: Commit** `git add docs/superpowers/specs/2026-12-02-profile-invite-ui-design.md docs/superpowers/plans/2026-12-02-profile-invite-ui.md project/frontend/src/app/user/profile/profile-content.tsx project/frontend/src/app/user/profile/profile-content.test.tsx && git commit -m "style(frontend): restyle profile page"`.

### Task 2: Restyle invite card

**Files:**
- Modify: `project/frontend/src/app/user/_components/invite-card.tsx`
- Modify: `project/frontend/src/app/user/_components/invite-card.test.tsx`

**Interfaces:**
- Consumes: unchanged `InviteCard(props: InviteCardProps)`.
- Consumes: unchanged non-exported `InviteCardProps`, prop normalization helpers, and `CreateInviteLinkAction`.
- Produces: no interface changes; existing `data-testid` names unchanged.
- Consumes from existing UI: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `Badge`, `Separator`, `Button`.

- [ ] **Step 1: Write failing test** add `renders active invite card with Vietnamese copy and preserved test ids`; assert `Lời mời`, `Chưa tạo link`, `Tạo link mời`, `Hạn dùng`, no `read-only`, no revoke.
- [ ] **Step 2: Run test** `cd project/frontend && pnpm exec vitest run src/app/user/_components/invite-card.test.tsx`; expected FAIL on missing `Chưa tạo link` or `Hạn dùng`.
- [ ] **Step 3: Implement minimal restyle** only restyle `invite-card.tsx`; no invite logic changes.
- [ ] **Step 4: Run focused test** same command; expected PASS; existing tests remain.
- [ ] **Step 5: Focused prettier** `cd project/frontend && pnpm exec prettier --check src/app/user/_components/invite-card.tsx src/app/user/_components/invite-card.test.tsx`; expected PASS.
- [ ] **Step 6: Commit** `git add project/frontend/src/app/user/_components/invite-card.tsx project/frontend/src/app/user/_components/invite-card.test.tsx && git commit -m "style(frontend): restyle invite card"`.

### Task 3: Verify and update handoff

**Files:**
- Modify: `docs/handoff-ui.md`
- Create no product files.

**Interfaces:**
- Consumes: commits from Task 1 + Task 2.
- Produces: updated handoff with remaining share state + verification evidence.

- [ ] **Step 1: Run full gate** `cd project/frontend && pnpm exec prettier --check . && pnpm lint && pnpm typecheck && pnpm test`.
- [ ] **Step 2: Check Playwright evidence** verify no `@playwright/test`, no `playwright` CLI, no `playwright.config.*`, no e2e folder; do not install.
- [ ] **Step 3: Update handoff** mark profile UI applied; mark share UI partially applied only through existing invite-link UI; note no `/share`; note no fake read-only share; note Playwright full flow not runnable in current workspace; update verification numbers honestly; preserve pre-existing dirty files note.
- [ ] **Step 4: Commit handoff** `git add docs/handoff-ui.md && git commit -m "docs: update UI handoff"`.
