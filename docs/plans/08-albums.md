# Albums (Media) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Restyle màn ảnh & album theo `docs/wireframe/albums.html`.

**Architecture:** Visual-first. Giữ `medias-page.tsx`, `album-grid.tsx`, `album-dialog.tsx`, `media-upload.tsx` logic, chỉ đổi markup: album collage, dropzone, grid ảnh, lightbox, badge, empty state.

**Tech Stack:** Next.js 16, Tailwind v4, shadcn, lucide.

**Spec:** `docs/plans/00-overview.md` + `docs/wireframe/albums.html`.

## Global Constraints

Áp dụng từ `00-overview.md`. Thêm: không đổi API upload/assign media.

## Review Focus

- `medias-page.test.tsx` expect render → giữ role/label.
- Upload dropzone phải accessible (keyboard + screen reader).
- Mobile: grid 2 cột, album collage responsive.

## Tasks

### Task 1: Album list (collage)

**Files:**
- Modify: `src/app/group/_components/media/album-grid.tsx`

- [ ] **Step 1:** Đọc wireframe `albums.html`: album card collage (ảnh lớn + 3 ảnh nhỏ), tên album, số ảnh, ngày.
- [ ] **Step 2:** Restyle card: rounded-xl, shadow-sm, hover scale, typography.
- [ ] **Step 3:** Run typecheck → PASS. Commit `feat(albums): restyle album collage cards`.

### Task 2: Dropzone upload

**Files:**
- Modify: `src/app/group/_components/media/media-upload.tsx`

- [ ] **Step 1:** Đọc wireframe dropzone: border dashed, icon upload, text "Kéo thả hoặc chọn ảnh", hint định dạng.
- [ ] **Step 2:** Restyle dropzone + progress bar khi upload.
- [ ] **Step 3:** Run test → PASS. Commit `feat(albums): restyle upload dropzone`.

### Task 3: Grid ảnh + lightbox

**Files:**
- Modify: `src/app/group/_components/media/medias-page.tsx`

- [ ] **Step 1:** Restyle grid ảnh: masonry/grid 3-4 cột, hover overlay (tên, ngày, nút xoá).
- [ ] **Step 2:** Lightbox dialog theo wireframe (nếu đã có) — restyle backdrop + nav.
- [ ] **Step 3:** Empty state: icon + "Chưa có ảnh nào" + CTA upload.
- [ ] **Step 4:** Run `medias-page.test.tsx` → PASS. Commit `feat(albums): restyle media grid and lightbox`.

### Task 4: Album dialog (tạo/sửa)

**Files:**
- Modify: `src/app/group/_components/media/album-dialog.tsx`

- [ ] **Step 1:** Restyle dialog form: tên album, mô tả, submit.
- [ ] **Step 2:** Run test → PASS. Commit `feat(albums): restyle album dialog`.

### Task 5: Gate & handoff

- [ ] **Step 1:** Gate. **Step 2:** Cập nhật handoff + tick overview + gap. **Step 3:** Commit `docs(handoff): mark albums module done`.

## Interfaces

- Consumes: media/album API — không đổi.
- Produces: không có component mới.

## Acceptance

- Màn albums khớp wireframe; test pass; gate xanh.
