# Invite — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Restyle các màn invite (join/expired/create) theo `docs/wireframe/invite-*.html`, giữ nguyên logic join/create.

**Architecture:** Visual-first. Invite page là client component lớn (`src/app/invite/page.tsx` + `components/*`); restyle container/card/form theo wireframe, không đổi action.

**Tech Stack:** Next.js 16, Tailwind v4, shadcn, react-hook-form + zod.

**Spec:** `docs/plans/00-overview.md` + `docs/wireframe/invite-join.html`, `invite-expired.html`, `invite-create.html`.

## Global Constraints

Áp dụng từ `00-overview.md`. Thêm: không đổi route `/invite`, `/invite?code=...`.

## Review Focus

- Trạng thái loading khi join/create (wireframe có skeleton/spinner).
- Lỗi token hết hạn / không tồn tại → màn expired phải có CTA "Về trang chủ" + "Tạo cây mới".
- Mobile: form full-width, card không tràn.

## Tasks

### Task 1: Invite layout & card khung

**Files:**
- Modify: `src/app/invite/layout.tsx`
- Modify: `src/app/invite/page.tsx`

- [ ] **Step 1:** Đọc wireframe 3 file, ghi copy headline/sub-copy/CTA.
- [ ] **Step 2:** Restyle layout: centered card max-w-md, logo, background surface token. Giữ `Suspense`/cookie logic.
- [ ] **Step 3:** Run typecheck → PASS. Commit `feat(invite): restyle invite shell`.

### Task 2: Join card

**Files:**
- Modify: `src/app/invite/components/join-card.tsx`
- Test: `src/app/invite/components/join-card.test.tsx`

- [ ] **Step 1:** Đối chiếu wireframe `invite-join.html`: avatar nhóm, tên nhóm, vai trò được mời, nút "Tham gia", link "Đăng nhập trước".
- [ ] **Step 2:** Cập nhật test asserting label nút + tên nhóm.
- [ ] **Step 3:** Run test → FAIL (nếu test mới).
- [ ] **Step 4:** Restyle card: avatar size, badge vai trò, button primary full-width, helper text.
- [ ] **Step 5:** Run test → PASS. Commit `feat(invite): restyle join card`.

### Task 3: Expired / not-found state

**Files:**
- Modify: `src/app/invite/components/*` (verify path cho expired)
- Test: `src/app/invite/invite-page.test.tsx`

- [ ] **Step 1:** Đọc `invite-expired.html`: icon, headline, sub-copy, 2 CTA.
- [ ] **Step 2:** Restyle empty-state component (dùng `src/components/ui/empty.tsx`).
- [ ] **Step 3:** Run test → PASS. Commit `feat(invite): restyle expired state`.

### Task 4: Create group form

**Files:**
- Modify: `src/app/invite/components/create-group.tsx`
- Test: `src/app/invite/components/create-group.test.tsx`

- [ ] **Step 1:** Đọc `invite-create.html`: fields tên nhóm, mô tả, submit, helper đồng bộ tên cây.
- [ ] **Step 2:** Restyle form: field group, helper text, button full-width, loading state.
- [ ] **Step 3:** Run test → PASS. Commit `feat(invite): restyle create-group form`.

### Task 5: Gate & handoff

- [ ] **Step 1:** Gate prettier → lint → typecheck → test.
- [ ] **Step 2:** Cập nhật `docs/handoff-ui.md` + tick `00-overview.md`.
- [ ] **Step 3:** Append gap. Commit `docs(handoff): mark invite module done`.

## Interfaces

- Consumes: `modules/group/*` action, `join-card`/`create-group` props không đổi.
- Produces: không có component mới.

## Acceptance

- 3 trạng thái invite khớp wireframe.
- Test invite pass; gate xanh.
