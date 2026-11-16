# Stage-1 Cleanup — Remove SaaS Shell (admin/blog/marketing/dead) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Remove dead SaaS shell: admin routes, blog/blog-media modules, marketing (public) pages, orphan files, dead menu items. Keep core family-tree flow intact.

**Architecture:** Delete self-contained route groups and modules; update proxy (remove admin RBAC + roleRights) and proxy tests; remove store/blog slice registration; verify build/tests green.

**Tech Stack:** Next 16 App Router, Redux Toolkit, vitest.

**Spec:** `docs/planing-refactor-fe/04-thu-tu-thuc-hien.md` stage 1; `docs/planing-refactor-fe/05-pham-vi-tiem-do.md` F6.

## Global Constraints

- F6: no dead routes/menus. Remove all references to deleted routes.
- All UI text Vietnamese; code/commits English.
- Gate order: prettier --check (touched) → lint → tsc --noEmit → test → build in project/frontend.
- Commit after each task; subagent self-review caveman-review (max 3).

## Review Focus

1. No dangling imports to deleted modules after cleanup (tsc must pass).
2. proxy.ts must not reference removed admin routes; proxy.test.ts updated accordingly.
3. store/index.ts must not register deleted blog slice; no blogApi usage remains in src.
4. Build must succeed with all deleted routes gone.

---

### Task 1: Remove (public) marketing route group + orphan files

**Files:**
- Delete: `src/app/(public)/` (entire directory)
- Delete: `src/app/invite/invite-content-page.tsx`
- Modify: any imports referencing deleted files (grep).

- [ ] **Step 1: Delete directories/files.**
- [ ] **Step 2: Fix dangling imports** (grep for invite-content-page, (public) components).
- [ ] **Step 3: Run gates.**
- [ ] **Step 4: Commit** `chore(cleanup): remove marketing (public) pages and orphan files`.

---

### Task 2: Remove admin route group + proxy RBAC

**Files:**
- Delete: `src/app/admin/` (entire directory)
- Modify: `src/proxy.ts` (remove roleRights admin + isAdminRoute block)
- Modify: `src/proxy.test.ts` (remove admin-related test cases)

- [ ] **Step 1: Delete admin directory.**
- [ ] **Step 2: Edit proxy.ts** remove roleRights + isAdminRoute block.
- [ ] **Step 3: Edit proxy.test.ts** remove admin test cases.
- [ ] **Step 4: Run gates.**
- [ ] **Step 5: Commit** `chore(cleanup): remove admin routes and RBAC`.

---

### Task 3: Remove blog + blog-media modules and store slice

**Files:**
- Delete: `src/modules/blog/`, `src/modules/blog-media/`
- Delete: `src/store/blog/`
- Modify: `src/store/index.ts` (remove blog reducer)
- Modify: `src/lib/api/api-client.lib.ts` (remove blog/blogMedia entries)
- Modify: any other references (grep).

- [ ] **Step 1: Delete directories.**
- [ ] **Step 2: Edit store/index.ts and api-client.**
- [ ] **Step 3: Fix dangling imports.**
- [ ] **Step 4: Run gates.**
- [ ] **Step 5: Commit** `chore(cleanup): remove blog and blog-media modules`.

---

### Task 4: Gates + build + ledger

**Files:**
- No src changes unless gate fix.

- [ ] **Step 1: Run full gate** prettier/lint/tsc/test/build.
- [ ] **Step 2: Append ledger.**
- [ ] **Step 3: Commit** `chore(cleanup): stage-1 verification gates`.