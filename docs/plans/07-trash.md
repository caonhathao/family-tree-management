# Trash — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Restyle thùng rác ảnh theo `docs/wireframe/trash.html`.

**Architecture:** Visual-first. Giữ `trash-page.tsx` logic (list deleted media, restore, hard delete confirm), chỉ đổi markup: grid ảnh, badge "Xoá X ngày trước", bulk select, confirm 2 bước, empty state.

**Tech Stack:** Next.js 16, Tailwind v4, shadcn, lucide.

**Spec:** `docs/plans/00-overview.md` + `docs/wireframe/trash.html`.

## Global Constraints

Áp dụng từ `00-overview.md`. Thêm: không đổi API restore/delete.

## Review Focus

- `trash-page.test.tsx` expect render + action → giữ role/label.
- Confirm 2 bước cho xoá vĩnh viễn (wireframe) — không xoá 1 click.
- Mobile: grid 2 cột, bulk bar sticky bottom.

## Tasks

### Task 1: Grid ảnh đã xoá

**Files:**
- Modify: `src/app/group/_components/trash/trash-page.tsx`

- [ ] **Step 1:** Đọc wireframe `trash.html`: grid thumbnail, overlay checkbox, badge ngày xoá, nút Khôi phục / Xoá vĩnh viễn.
- [ ] **Step 2:** Restyle grid: `grid-cols-2 md:grid-cols-4`, thumbnail rounded, overlay hover/focus.
- [ ] **Step 3:** Run typecheck → PASS. Commit `feat(trash): restyle deleted media grid`.

### Task 2: Bulk select + action bar

**Files:**
- Modify: `src/app/group/_components/trash/trash-page.tsx`

- [ ] **Step 1:** Thêm checkbox chọn nhiều + sticky action bar (Khôi phục đã chọn / Xoá vĩnh viễn đã chọn) theo wireframe.
- [ ] **Step 2:** Giữ logic bulk action nếu đã có; nếu chưa → GAP ghi nhận, chỉ restyle single action.
- [ ] **Step 3:** Run test → PASS. Commit `feat(trash): add bulk action bar`.

### Task 3: Confirm 2 bước + empty state

**Files:**
- Modify: `src/app/group/_components/trash/trash-page.tsx`

- [ ] **Step 1:** Dialog xác nhận xoá vĩnh viễn: tiêu đề đỏ, mô tả hậu quả, nút "Xoá vĩnh viễn" danger.
- [ ] **Step 2:** Empty state: icon, "Thùng rác trống", CTA về Albums.
- [ ] **Step 3:** Run `trash-page.test.tsx` → PASS. Commit `feat(trash): add confirm dialog and empty state`.

### Task 4: Gate & handoff

- [ ] **Step 1:** Gate. **Step 2:** Cập nhật handoff + tick overview + gap. **Step 3:** Commit `docs(handoff): mark trash module done`.

## Interfaces

- Consumes: trash page props/API — không đổi.
- Produces: không có component mới.

## Acceptance

- Màn trash khớp wireframe; confirm 2 bước hoạt động.
- Test pass; gate xanh.
