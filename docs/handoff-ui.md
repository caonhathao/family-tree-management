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

## Chưa làm
- Áp dụng UI cho các trang: share, profile.
- Verify Playwright full flow.

## Gate
- prettier/typecheck pass; lint pass on changed files.
- Tests: 260/266 pass; 6 fail pre-existing (backend not running) không liên quan UI.

## Ghi chú
- `--on-primary` đặt `#ffffff` theo yêu cầu người dùng (contrast slightly dưới AA).
- Không commit các thay đổi ngoài phạm vi.
