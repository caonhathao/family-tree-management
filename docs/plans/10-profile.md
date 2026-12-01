# Profile — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Restyle màn hồ sơ (tabs: hồ sơ / nhóm / bảo mật / xoá tài khoản) theo `docs/wireframe/profile.html`.

**Architecture:** Visual-first. Giữ `user/profile/*`, `user/groups/*`, `user/secure/*` logic, chỉ đổi markup: tabs, card, form, table, dialog xác nhận.

**Tech Stack:** Next.js 16, Tailwind v4, shadcn, react-hook-form + zod.

**Spec:** `docs/plans/00-overview.md` + `docs/wireframe/profile.html`.

## Global Constraints

Áp dụng từ `00-overview.md`. Thêm: không đổi API user/group/auth.

## Review Focus

- `account-card.test.tsx`, `group-card.test.tsx`, `invite-card.test.tsx`, `people-table.test.tsx`, `delete-account-card.test.tsx` expect role/label → giữ.
- Tab state phải sync với URL/route nếu hiện có (không phá deep link).
- Mobile: tabs scroll ngang, table horizontal scroll.

## Tasks

### Task 1: Tab shell & layout

**Files:**
- Modify: `src/app/user/layout.tsx`, `src/app/user/profile/profile-content.tsx`

- [ ] **Step 1:** Đọc wireframe `profile.html` tabs: Hồ sơ / Nhóm / Bảo mật / Xoá tài khoản.
- [ ] **Step 2:** Restyle tabs (shadcn Tabs) + container max-w-3xl + spacing.
- [ ] **Step 3:** Run typecheck → PASS. Commit `feat(profile): restyle tab shell`.

### Task 2: Hồ sơ (bio + avatar + update user)

**Files:**
- Modify: `src/app/user/profile/components/forms/bio-user.tsx`, `update-user.tsx`

- [ ] **Step 1:** Restyle card hồ sơ: avatar lớn + upload, field group, save button.
- [ ] **Step 2:** Run test → PASS. Commit `feat(profile): restyle profile forms`.

### Task 3: Nhóm (group list + invite + role dialog + transfer)

**Files:**
- Modify: `src/app/user/groups/page.tsx`, `src/app/user/groups/_components/groups-content.tsx`, `src/app/user/_components/{group-card,invite-card,role-dialog,transfer-dialog}.tsx`

- [ ] **Step 1:** Đọc wireframe phần nhóm: danh sách nhóm (card), lời mời đang chờ, nút quản lý vai trò/chuyển quyền.
- [ ] **Step 2:** Restyle group card: logo, tên, vai trò badge, action menu.
- [ ] **Step 3:** Restyle invite card + role/transfer dialog.
- [ ] **Step 4:** Run `group-card.test.tsx`, `invite-card.test.tsx` → PASS. Commit `feat(profile): restyle groups and invites`.

### Task 4: Bảo mật (auth list + change password/email)

**Files:**
- Modify: `src/app/user/secure/secure-content.tsx`, `src/app/user/secure/_components/**`

- [ ] **Step 1:** Restyle bảng đăng nhập (data-table) + form đổi mật khẩu/email + thêm auth method.
- [ ] **Step 2:** Run `people-table.test.tsx` → PASS. Commit `feat(profile): restyle security section`.

### Task 5: Xoá tài khoản

**Files:**
- Modify: `src/app/user/_components/delete-account-card.tsx`

- [ ] **Step 1:** Restyle card danger: border destructive, confirm dialog 2 bước (nhập "XOÁ" hoặc mật khẩu).
- [ ] **Step 2:** Run `delete-account-card.test.tsx` → PASS. Commit `feat(profile): restyle delete account`.

### Task 6: Gate & handoff

- [ ] **Step 1:** Gate. **Step 2:** Cập nhật handoff + tick overview + gap. **Step 3:** Commit `docs(handoff): mark profile module done`.

## Interfaces

- Consumes: user/group/auth API — không đổi.
- Produces: không có component mới.

## Acceptance

- Màn profile khớp wireframe; test pass; gate xanh.
