# Refactor UI FE theo wireframe — Plan tổng

> **For agentic workers:** Mỗi module có 1 file plan riêng trong `docs/plans/`. Thực thi theo `superpowers:subagent-driven-development`: 1 subagent/module, TDD theo step trong plan, commit, tự review (`caveman-review`), main agent review lại rồi mới sang module kế tiếp.

**Mục tiêu:** áp chi tiết thiết kế `docs/wireframe/` vào UI thật của `project/frontend`, từng module, không đổi logic/API.

**Spec:** `docs/handoff-ui.md` (handoff gốc) + `docs/wireframe/README.md` (design system + quy ước).

## Phạm vi (đã chốt với user: phương án A — visual-first)

**Làm:**
- Đổi markup / style / UX trong component **sẵn có** để khớp wireframe.
- Nhận hành vi mới **chỉ khi** wireframe đã vẽ và chi phí thấp: empty state, skeleton, lỗi inline, helper text, thanh "chưa lưu", confirm 2 bước, badge trạng thái, responsive mobile.
- Dựng lại các bề mặt wireframe đề xuất bằng Tailwind v4 + shadcn (không copy CSS wireframe — xem `docs/wireframe/README.md` dòng 96-101).

**Không làm:**
- `share.html` / `share-view.html`: FE **không có route**, BE **không có endpoint/bảng** share (`api-client.lib.ts` không có `share`, Prisma chỉ có `invite` + `auth.token`). → ghi vào gap log, chờ BE.
- Thay đổi backend, Prisma schema, API contract.
- Viết lại logic form/hook/store, đổi tên route.

## Global Constraints

- Chỉ chạy lệnh trong `project/frontend/`. Repo không có root workspace, **pnpm only**.
- Gate mỗi task, đúng thứ tự CI: `pnpm exec prettier --check .` → `pnpm lint` → `pnpm typecheck` → `pnpm test`.
- Prettier frontend: `singleQuote: false` (ngược backend). Không format file backend.
- Toàn bộ copy hiển thị: **tiếng Việt**. Code/class/tên file: tiếng Anh.
- Không inline URL `/api/...` — endpoint đi qua `src/lib/api/api-client.lib.ts`.
- Không sửa `src/proxy.ts` public routes trừ khi task nói rõ.
- Không commit thay đổi ngoài phạm vi module (repo đang có dirty file ở `project/backend/*`, `project/frontend/{dockerfile,next-env.d.ts,next.config.ts,package.json,pnpm-lock.yaml}` — **không** stage chúng).
- Token màu: dùng token trong `src/app/globals.css` (`--brand-primary` `#1a991a`, `--brand-secondary` `#7a9972`, `--brand-surface` `#f5fbf2`, `--brand-warm` `#f6edd9`). Không hardcode hex mới.

## Review Focus

1. **Test cũ vỡ do đổi markup** — nhiều test assert DOM/copy hiện tại (xem `## 5. Test hiện có` trong recon từng module). Đổi style không được làm mất khả năng truy cập (role/label/name) mà test đang dựa vào; nếu buộc phải đổi, sửa test trong cùng task và ghi lý do.
2. **Mobile ≤ 480px** — wireframe có bottom nav 5 mục + drawer có scrim; dễ vỡ layout khi chỉ test desktop.
3. **Dark mode** — mọi bề mặt mới phải đọc được ở cả 2 theme (token suy bằng `color-mix`, không hex cứng).
4. **Phân quyền `data-perm`** — 5 vai trò (owner/editor/viewer/guest/anon) ẩn/hiện nút. Restyle không được làm lộ nút cho vai trò không có quyền.
5. **Trạng thái rỗng / đang tải / lỗi** — mỗi màn phải có empty state + skeleton + thông báo lỗi tiếng Việt, không để trắng màn hình.

## Thứ tự module

| # | Module | Plan file | Wireframe | Trạng thái |
|---|---|---|---|---|
| 0 | Dọn dẹp trước khi bắt đầu | `01-task-0-cleanup.md` | — | chưa làm |
| 1 | Auth (login/register/forgot/reset) | `02-auth.md` | `auth-*.html` | xong (f549065) |
| 2 | Invite (join/expired/create) | `03-invite.md` | `invite-*.html` | xong (c040c81) |
| 3 | Group tree (canvas/node/sheet/toolbar) | `04-group-tree.md` | `group-tree.html` | xong (0e920b0) |
| 4 | Member form (sheet thêm/sửa + quan hệ) | `05-member-form.md` | `member-form.html` | xong (7086418) |
| 5 | Activity | `06-activity.md` | `activity.html` | xong (b576f63) |
| 6 | Trash | `07-trash.md` | `trash.html` | xong (f5d21da) |
| 7 | Albums / media | `08-albums.md` | `albums.html` | xong (17589e6) |
| 8 | Events | `09-events.md` | `events.html` | xong (87c0cdc) |
| 9 | Profile (hồ sơ / nhóm / bảo mật / xoá tài khoản) | `10-profile.md` | `profile.html` | chưa làm |

Thứ tự theo phụ thuộc: shell + primitives đã xong (`dfc8e0b`, `ea83d2d`), tree là nền của member-form; activity/trash/albums/events dùng chung table/badge/empty-state nên làm sau khi primitives được kiểm chứng ở tree + member-form.

## Quy trình cập nhật handoff

Module xong = gate xanh + main agent review diff + commit đã có hash. Khi đó:
1. Trong `docs/handoff-ui.md`, chuyển dòng module từ `## Chưa làm` sang `## Đã hoàn thành` kèm commit hash và ghi chú ngắn.
2. Tick bảng thứ tự ở trên thành `xong (<hash>)`.
3. Append gap phát hiện được vào `docs/plans/_gaps-wireframe.md`.

## Gap log (frame thiếu / sai)

`docs/plans/_gaps-wireframe.md` — mỗi module append trong lúc làm. Sau khi toàn bộ module xong, tổng hợp thành danh sách frame cần vẽ mới/sửa lại trong `docs/wireframe/`. Đã biết trước:
- `share.html`, `share-view.html`: chờ BE (không có API).
- Chưa có frame cho: màn lỗi 404/500 (`src/app/not-found.tsx`), trạng thái loading toàn trang, xác nhận xoá nhóm (đang là dialog trong `family-setting-drawer.tsx`).
