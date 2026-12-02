# Events — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Restyle màn sự kiện theo `docs/wireframe/events.html`.

**Architecture:** Visual-first. Giữ `events-page.tsx`, `event-calendar.tsx`, `family-events-list.tsx`, `day-events-dialog.tsx`, `forms/event-form.tsx`, `forms/delete-event-dialog.tsx` logic, chỉ đổi markup: calendar, list, form, dialog.

**Tech Stack:** Next.js 16, Tailwind v4, shadcn, react-day-picker (calendar).

**Spec:** `docs/plans/00-overview.md` + `docs/wireframe/events.html`.

## Global Constraints

Áp dụng từ `00-overview.md`. Thêm: không đổi API event CRUD.

## Review Focus

- `events-page.test.tsx` expect render → giữ role/label.
- Calendar phải responsive (mobile: full-width, touch).
- Form sự kiện dài (21KB) — chỉ restyle, không refactor logic.

## Tasks

### Task 1: Calendar

**Files:**
- Modify: `src/app/group/_components/event-calendar.tsx`

- [ ] **Step 1:** Đọc wireframe `events.html` phần calendar: tháng hiện tại, ngày có sự kiện (dot), chọn ngày.
- [ ] **Step 2:** Restyle calendar: token màu, dot indicator, selected day ring, header nav.
- [ ] **Step 3:** Run typecheck → PASS. Commit `feat(events): restyle event calendar`.

### Task 2: Danh sách sự kiện

**Files:**
- Modify: `src/app/group/_components/family-events-list.tsx`, `day-events-dialog.tsx`

- [ ] **Step 1:** Restyle list item: date badge, title, mô tả, location, nút sửa/xoá.
- [ ] **Step 2:** Day events dialog: list compact + CTA thêm sự kiện.
- [ ] **Step 3:** Run test → PASS. Commit `feat(events): restyle events list and day dialog`.

### Task 3: Form sự kiện

**Files:**
- Modify: `src/app/group/_components/forms/event-form.tsx`

- [ ] **Step 1:** Đọc wireframe form: title, ngày, giờ, địa điểm, mô tả, nhắc nhở, lặp lại.
- [ ] **Step 2:** Restyle field groups, date/time pickers, footer sticky.
- [ ] **Step 3:** Run test → PASS. Commit `feat(events): restyle event form`.

### Task 4: Delete dialog + empty state

**Files:**
- Modify: `src/app/group/_components/forms/delete-event-dialog.tsx`
- Modify: `src/app/group/events/page.tsx`

- [ ] **Step 1:** Restyle delete dialog confirm 2 bước.
- [ ] **Step 2:** Empty state khi chưa có sự kiện.
- [ ] **Step 3:** Run `events-page.test.tsx` → PASS. Commit `feat(events): add delete confirm and empty state`.

### Task 5: Gate & handoff

- [ ] **Step 1:** Gate. **Step 2:** Cập nhật handoff + tick overview + gap. **Step 3:** Commit `docs(handoff): mark events module done`.

## Interfaces

- Consumes: event API/form schema — không đổi.
- Produces: không có component mới.

## Acceptance

- Màn events khớp wireframe; test pass; gate xanh.
