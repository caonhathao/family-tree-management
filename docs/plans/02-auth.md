# Auth — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development. Steps dùng checkbox (`- [ ]`). Gate chạy trong `project/frontend`.

**Goal:** Restyle các màn auth (login/register/forgot/reset + sent) theo `docs/wireframe/auth-*.html`, giữ nguyên logic form/validation/API.

**Architecture:** Visual-first. Giữ `AuthLayout` (2 cột) đã có ở `e7a7d2d`, bổ sung panel trái theo wireframe (logo, headline, illustration placeholder), chuẩn hoá `AuthShell`, card, field, lỗi inline, trạng thái loading. Không đổi `modules/auth/*` action/schema.

**Tech Stack:** Next.js 16 App Router, Tailwind v4, shadcn/ui (new-york), react-hook-form + zod, sonner.

**Spec:** `docs/plans/00-overview.md` + `docs/wireframe/auth-login.html`, `auth-register.html`, `auth-forgot.html`, `auth-forgot.html` (tab sent).

## Global Constraints

Áp dụng từ `00-overview.md`. Thêm:
- Không đổi route `/auth`, `/auth/forgot-password`, `/auth/forgot-password/sent`, `/auth/reset-password`.
- `AuthContent`/`AuthShell` là điểm vào duy nhất cho UI — restyle tại đó, không fork component.
- Copy tiếng Việt khớp wireframe; giữ placeholder/aria-label hiện có để test không vỡ.

## Review Focus

- Form validation message vẫn hiển thị inline đỏ dưới field (test đang expect `errors.email.message`).
- Google OAuth button ẩn đúng khi `hideGoogle=true` (mock mode).
- Focus order / tab order không đổi (test `auth-content`? kiểm tra nếu có).
- Password strength meter (wireframe) chỉ là UI — không thêm validation mới.

## Tasks

### Task 1: Auth panel trái + shell

**Files:**
- Modify: `src/app/auth/layout.tsx`
- Modify: `src/components/auth/auth-shell.tsx` (nếu có) — kiểm tra đường dẫn thực tế trước khi sửa.
- Test: `src/app/auth/components/*.test.tsx` (nếu có)

- [ ] **Step 1:** `grep -rl "AuthShell" project/frontend/src` để xác định file. Ghi path thật vào task trước khi sửa.
- [ ] **Step 2:** Đối chiếu wireframe `auth-login.html` panel trái: logo "Gia phả", headline, sub-copy, illustration placeholder (svg/color-mix). Cập nhật `layout.tsx` aside: thêm headline phụ + illustration container + footer link.
- [ ] **Step 3:** Chạy `pnpm typecheck` → PASS.
- [ ] **Step 4:** Commit `feat(auth): polish auth left panel per wireframe`.

### Task 2: Login form

**Files:**
- Modify: `src/app/auth/components/auth-content.tsx` (hoặc tương đương — verify path Step 1)
- Test: `src/app/auth/**/*.test.tsx`

- [ ] **Step 1:** Đọc wireframe `auth-login.html`, liệt kê block: email field, password field, show/hide, remember me, submit, link forgot, divider, Google button, link register. Ghi copy chính xác.
- [ ] **Step 2:** Viết/điều chỉnh test asserting: render form có label "Email", "Mật khẩu"; submit disabled khi pending; Google button ẩn khi `hideGoogle`.
- [ ] **Step 3:** Run test → FAIL (nếu test mới) hoặc PASS (nếu chỉ restyle).
- [ ] **Step 4:** Restyle form: spacing `gap-4`, button full-width `size="lg"`, link forgot căn phải, divider "hoặc", Google button outline. Không đổi handler.
- [ ] **Step 5:** Run `pnpm test -- auth` → PASS.
- [ ] **Step 6:** Commit `feat(auth): restyle login form per wireframe`.

### Task 3: Register form

**Files:**
- Modify: `src/app/auth/components/*register*` (verify path)
- Test: `src/app/auth/**/*.test.tsx`

- [ ] **Step 1:** Đọc `auth-register.html`: fields (họ tên, email, mật khẩu, xác nhận mật khẩu), password strength meter, terms checkbox, submit, link login.
- [ ] **Step 2:** Thêm component `password-strength` (nếu chưa có) trong `src/components/auth/` — chỉ UI bar 4 mức, tính từ length + diversity, không validation.
- [ ] **Step 3:** Restyle fields theo wireframe, thêm helper text + lỗi inline.
- [ ] **Step 4:** Run test → PASS.
- [ ] **Step 5:** Commit `feat(auth): restyle register form + password strength`.

### Task 4: Forgot password (3 trạng thái)

**Files:**
- Modify: `src/app/auth/forgot-password/page.tsx`
- Modify: `src/app/auth/forgot-password/sent/page.tsx`
- Test: `src/app/auth/forgot-password/**/*.test.tsx`

- [ ] **Step 1:** Đọc `auth-forgot.html` — 3 tab: nhập email / đã gửi / đặt lại. Ghi copy.
- [ ] **Step 2:** Restyle `forgot-password/page.tsx`: card borderless, field group, helper text, button full-width. Giữ logic submit + redirect.
- [ ] **Step 3:** Restyle `sent/page.tsx`: icon check, headline "Đã gửi link", email highlight, nút "Mở email", link "Gửi lại", countdown 60s (UI only, không thêm API).
- [ ] **Step 4:** Run test → PASS.
- [ ] **Step 5:** Commit `feat(auth): restyle forgot-password flow`.

### Task 5: Reset password

**Files:**
- Modify: `src/app/auth/reset-password/page.tsx`
- Test: `src/app/auth/reset-password/**/*.test.tsx`

- [ ] **Step 1:** Đọc wireframe phần reset (nếu có trong `auth-forgot.html` tab 3) — fields mật khẩu mới + xác nhận, strength meter, submit.
- [ ] **Step 2:** Restyle form, thêm strength meter dùng component Task 3.
- [ ] **Step 3:** Run test → PASS.
- [ ] **Step 4:** Commit `feat(auth): restyle reset-password form`.

### Task 6: Gate & handoff

- [ ] **Step 1:** Chạy gate: prettier → lint → typecheck → test trong `project/frontend`.
- [ ] **Step 2:** Cập nhật `docs/handoff-ui.md`: chuyển "auth" từ Chưa làm → Đã hoàn thành + commit hash.
- [ ] **Step 3:** Tick `00-overview.md` bảng thứ tự: auth = `xong (<hash>)`.
- [ ] **Step 4:** Append gap (nếu có) vào `docs/plans/_gaps-wireframe.md`.
- [ ] **Step 5:** Commit `docs(handoff): mark auth module done`.

## Interfaces

- Consumes: `AuthLayout`, `AuthShell`, `modules/auth/*` (action/schema/dto) — không đổi.
- Produces: `PasswordStrength` component tại `src/components/auth/password-strength.tsx` (props `{ value: string }`).

## Acceptance

- 4 màn auth khớp wireframe về layout/copy/trạng thái.
- Gate xanh; test auth pass.
- Không thay đổi API call hay validation.
