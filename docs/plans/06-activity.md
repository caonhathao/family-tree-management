# Activity — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Restyle màn lịch sử thay đổi theo `docs/wireframe/activity.html`.

**Architecture:** Visual-first. Giữ `activity-page.tsx` + `activity-list.tsx` logic (fetch/pagination/filter), chỉ đổi markup: timeline/list, badge loại hành động, filter tabs, empty state, skeleton.

**Tech Stack:** Next.js 16, Tailwind v4, shadcn, lucide icons.

**Spec:** `docs/plans/00-overview.md` + `docs/wireframe/activity.html`.

## Global Constraints

Áp dụng từ `00-overview.md`. Thêm: không đổi API filter/pagination params.

## Review Focus

- `activity-page.test.tsx` expect list render + empty state → giữ role/label.
- Mobile: filter tabs scroll ngang, list full-width.
- Dark mode: badge màu hành động (create/update/delete) phải đọc được.

## Tasks

### Task 1: Filter tabs + header

**Files:**
- Modify: `src/app/group/_components/activity/activity-page.tsx`

- [ ] **Step 1:** Đọc wireframe `activity.html`: tabs (Tất cả / Thêm / Sửa / Xoá), search, date filter.
- [ ] **Step 2:** Restyle tabs dùng `Tabs` shadcn, search input với icon, date picker (nếu có dữ liệu).
- [ ] **Step 3:** Run typecheck → PASS. Commit `feat(activity): restyle filter header`.

### Task 2: Activity list (timeline)

**Files:**
- Modify: `src/app/group/_components/activity/activity-list.tsx`

- [ ] **Step 1:** Đọc wireframe list item: avatar người làm, mô tả hành động, target, thời gian, badge loại.
- [ ] **Step 2:** Restyle item: avatar sm, text-sm, badge variant theo action, relative time.
- [ ] **Step 3:** Empty state: icon + "Chưa có hoạt động nào" + CTA.
- [ ] **Step 4:** Skeleton 5 dòng khi loading.
- [ ] **Step 5:** Run `activity-page.test.tsx` → PASS. Commit `feat(activity): restyle activity list`.

### Task 3: Pagination / load more

**Files:**
- Modify: `src/app/group/_components/activity/activity-page.tsx`

- [ ] **Step 1:** Restyle nút "Tải thêm" / pagination theo wireframe.
- [ ] **Step 2:** Run test → PASS. Commit `feat(activity): restyle pagination`.

### Task 4: Gate & handoff

- [ ] **Step 1:** Gate. **Step 2:** Cập nhật handoff + tick overview + gap. **Step 3:** Commit `docs(handoff): mark activity module done`.

## Interfaces

- Consumes: activity fetch hook/API — không đổi.
- Produces: không có component mới.

## Acceptance

- Màn activity khớp wireframe; test pass; gate xanh.
