# Member Form — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Restyle sheet thêm/sửa thành viên + form quan hệ + form sự kiện liên quan theo `docs/wireframe/member-form.html`.

**Architecture:** Visual-first. Giữ `member-form-sheet.tsx` logic (react-hook-form + zod), chỉ đổi markup/style: field group, helper text, lỗi inline, footer sticky, thanh "chưa lưu", confirm đóng khi dirty.

**Tech Stack:** Next.js 16, Tailwind v4, shadcn, react-hook-form + zod.

**Spec:** `docs/plans/00-overview.md` + `docs/wireframe/member-form.html`, `landing-component.html` (field group/helper/unsaved bar).

## Global Constraints

Áp dụng từ `00-overview.md`. Thêm:
- Không đổi schema validation (`memberFormSchema` / `relationshipFormSchema`).
- Không đổi submit handler / API call.
- Thanh "chưa lưu" chỉ là UI state từ `formState.isDirty`.

## Review Focus

- `member-form-sheet.test.tsx`, `member-search-dialog.test.tsx` expect role/label — đổi markup phải giữ `aria-label`/`name`.
- Sheet đóng khi dirty phải confirm (2 bước) — không mất dữ liệu im lặng.
- Mobile: sheet full-height, footer sticky bottom.

## Tasks

### Task 1: Sheet khung & header

**Files:**
- Modify: `src/app/group/_components/member-form-sheet.tsx`

- [ ] **Step 1:** Đọc wireframe `member-form.html` phần header sheet: title "Thêm thành viên" / "Sửa thành viên", subtitle, close button.
- [ ] **Step 2:** Restyle SheetHeader: typography, border-b, spacing; thêm badge "Chưa lưu" khi dirty.
- [ ] **Step 3:** Run typecheck → PASS. Commit `feat(member-form): restyle sheet header`.

### Task 2: Field groups thông tin cá nhân

**Files:**
- Modify: `src/app/group/_components/member-form-sheet.tsx`

- [ ] **Step 1:** Đối chiếu wireframe: họ tên, giới tính, ngày sinh, ngày mất (optional), avatar upload, ghi chú.
- [ ] **Step 2:** Restyle từng Field: label, input, helper text, lỗi inline đỏ. Dùng `FieldGroup`/`Field`.
- [ ] **Step 3:** Avatar upload: dropzone style (border dashed, icon, text) theo wireframe.
- [ ] **Step 4:** Run `member-form-sheet.test.tsx` → PASS. Commit `feat(member-form): restyle personal info fields`.

### Task 3: Đồng bộ tên nhóm → tên cây

**Files:**
- Modify: `src/app/group/_components/member-form-sheet.tsx` (hoặc `forms/new-family-form.tsx` — verify)

- [ ] **Step 1:** Wireframe có checkbox/helper "đồng bộ tên nhóm với tên cây gia phả". Kiểm tra code hiện có đã có logic chưa (`grep -rn "đồng bộ\|syncName" src`).
- [ ] **Step 2:** Nếu đã có → chỉ restyle; nếu chưa → thêm UI checkbox + handler gọi logic hiện có (không tạo API mới). Ghi GAP nếu cần BE.
- [ ] **Step 3:** Run test → PASS. Commit `feat(member-form): restyle name sync toggle`.

### Task 4: Quan hệ (relationship form)

**Files:**
- Modify: `src/app/group/_components/forms/relationship-form.tsx`

- [ ] **Step 1:** Đọc wireframe phần quan hệ: loại quan hệ select, người liên quan (member-select), ghi chú, ngày.
- [ ] **Step 2:** Restyle: field group, select trigger, member-select dropdown, textarea.
- [ ] **Step 3:** Run test → PASS. Commit `feat(member-form): restyle relationship form`.

### Task 5: Footer sticky + thanh "chưa lưu" + confirm đóng

**Files:**
- Modify: `src/app/group/_components/member-form-sheet.tsx`

- [ ] **Step 1:** Footer sticky bottom: nút Huỷ (outline) + Lưu (primary), loading state.
- [ ] **Step 2:** Thanh "chưa lưu" (banner) hiện khi `isDirty` và chưa submit.
- [ ] **Step 3:** Confirm dialog khi đóng sheet mà dirty: "Bỏ thay đổi?" với Huỷ / Bỏ.
- [ ] **Step 4:** Run test → PASS. Commit `feat(member-form): add unsaved bar and close confirm`.

### Task 6: Gate & handoff

- [ ] **Step 1:** Gate prettier → lint → typecheck → test.
- [ ] **Step 2:** Cập nhật handoff + tick overview + gap log. Commit `docs(handoff): mark member-form module done`.

## Interfaces

- Consumes: `memberFormSchema`, `relationshipFormSchema`, `member-form-sheet` props — không đổi.
- Produces: không có component mới.

## Acceptance

- Sheet khớp wireframe; thanh "chưa lưu" + confirm đóng hoạt động.
- Test `member-form-sheet`, `member-search-dialog` pass.
- Gate xanh.
