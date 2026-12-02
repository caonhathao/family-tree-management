# Handoff: Áp dụng UI mới cho Frontend

## Đã hoàn thành

- Pull code mới nhất từ main (merge).
- Init codegraph + graphify.
- Tạo bộ wireframe mới `docs/wireframe/` (16+ màn, component showcase, node/path interaction, theme 4 màu, dọn note).
- Commit wireframe: `132a70c`.
- Áp dụng theme 4 màu vào `project/frontend/src/app/globals.css`.
- Áp dụng shell mới (topbar/sidebar/mobile) + commit `dfc8e0b`.
- Áp dụng component primitives (button, card, input, dialog, sheet, toast, skeleton, tabs, badge, empty) + commit `ea83d2d`.

- Áp dụng responsive màn home (landing) theo wireframe + commit `2597ab7`.

- A?p d���ng UI auth (login/register/forgot/reset) + PasswordStrength + commit f549065.

- Áp dụng UI invite (join/expired/create) + commit c040c81.

- Áp dụng UI group-tree (topbar/sidebar/canvas/node/sheet/dialog/empty) + commit 0e920b0.
- Áp dụng UI member-form (sheet header/fields/unsaved bar/close confirm/relationship form) + commit 7086418.
- A?p d���ng UI activity (filter header/tabs/timeline/badge/empty/skeleton/pagination) + commit b576f63.
- Áp dụng UI trash (grid ảnh đã xoá, confirm 2 bước, empty state) + commit f5d21da.
- Áp dụng UI albums (collage album, dropzone, grid ảnh, lightbox, empty state) + commit 17589e6.
- Áp dụng UI events (calendar, list, day dialog, form, delete confirm, empty state) + commit 87c0cdc.
- Áp dụng UI profile (header/avatar, `UpdateUserForm`, `DeleteAccountCard`, link bảo mật, tổng quan hoạt động, dung lượng) + commit `b08bf49`, `737d8ba`.
- Áp dụng UI invite card (trạng thái người xem, tạo/copy mã mời, hiển thị hạn) + commit `c7b9090`, `db135db`.

## Chưa làm

- UI share riêng: chưa có trang `/share`, chưa có read-only share view, chưa có share link thu hồi được, chưa có bảng link đang hoạt động, chưa có đổi role/chuyển quyền. Phần "share" hiện chỉ áp dụng một phần qua invite-link UI sẵn có trong trang user, không phải share view mới.
- Verify Playwright full flow: không chạy được trong workspace hiện tại. Không có `@playwright/test`, không có `playwright` CLI, không có `playwright.config.*`, không có thư mục e2e. Workspace chỉ có Playwright MCP — không phải dependency/CLI/config của Playwright test nên không chạy được full flow.

## Gate

Chạy trong `project/frontend/`, đúng thứ tự `prettier → lint → typecheck → test`:

- `pnpm exec prettier --check .`: FAIL — 965 file lệch style (pre-existing, không do thay đổi UI). Nguyên nhân: file kết thúc bằng CRLF kèm dòng trống cuối trên Windows, `.prettierrc` không khai báo `endOfLine: "auto"`; danh sách gồm cả output `.next/`. Chạy đúng phạm vi CI `prettier --check "src/**/*.{ts,tsx}"` vẫn FAIL 168 file. Các file của task (`profile-content.tsx`, `profile-content.test.tsx`, `invite-card.tsx`, `invite-card.test.tsx`) đều pass prettier.
- `pnpm lint`: FAIL — 168 errors, toàn bộ là `Delete ␍⏎` (prettier/prettier) ở cuối file, pre-existing; không có file nào của task trong danh sách lỗi. Kèm 30 warning pre-existing.
- `pnpm typecheck`: PASS.
- `pnpm test`: 48 file / 270 test passed; trong workspace dirty hiện tại, 1 lần chạy có thêm 7 unhandled error `ResizeObserver is not defined` từ `src/components/auth/auth-shell.test.tsx` (file pre-existing dirty, không commit, không sửa). Cần verify trên clean worktree.

## Ghi chú

- `--on-primary` đặt `#ffffff` theo yêu cầu người dùng (contrast slightly dưới AA).
- Không commit các thay đổi ngoài phạm vi.
- Không thay đổi backend, không thêm dependency mới.
- Hành vi copy invite giữ nguyên đúng như code hiện tại: copy mã token thô (ví dụ `inv_123`), không copy absolute link `/invite?token=...`. Nếu plan mô tả copy absolute link thì đây là conflict đã ghi nhận, không tự đổi hành vi.
- Playwright full flow chưa verify được (xem mục "Chưa làm").
- Các file dirty pre-existing (`project/backend/package.json`, lockfile, `project/frontend` config/test, wireframes bị xoá...) được giữ nguyên, không commit.
