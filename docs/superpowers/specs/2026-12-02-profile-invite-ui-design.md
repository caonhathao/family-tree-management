# Thiết kế: áp dụng UI profile + invite theo wireframe

## Mục tiêu
- Hoàn tất `docs/handoff-ui.md` phần còn lại cho trang `profile` và share/invite UI.
- Theo hướng **2**: chỉ restyle `profile` + `InviteCard`, không tạo route `/share`.
- Dùng `docs/wireframe/profile.html`, `docs/wireframe/share.html`, `docs/wireframe/share-view.html` làm tham chiếu visual.
- Tiếng Việt cho mọi text hiển thị.
- Dùng primitives hiện có (`Button`, `Card`, `Input`, `Tabs`, `Badge`, `Dialog`, `Separator`, toast).

## Không làm
- Không thêm backend API read-only share / thu hồi link.
- Không tạo `/share` route hoặc `/share-view` route.
- Không bịa dữ liệu read-only share, số lượt mở, đã có người vào, active links table.
- Không thêm chuyển quyền sở hữu/chủ nhóm mới ngoài feature hiện có.
- Không đụng thay đổi dirty không liên quan.

## Ràng buộc
- App hiện không có `/share`; backend hiện không có share-link read-only API.
- Share/invite thật hiện có: `CreateInviteLinkAction`, `/invite?token=...`, token, expiresAt, 7 ngày, copy.
- `InviteCard` hiện có test IDs: `invite-card`, `create-invite-button`, `invite-token`, `invite-code`, `copy-invite-button`, `invite-preview-link`, `invite-expiry`. Giữ lại để không break tests.
- Profile hiện có `UpdateUserForm`, avatar upload jpg/jpeg/webp max 2MB, activity summary, security, `DeleteAccountCard`. Giữ logic.
- Gate order `project/frontend`: `pnpm exec prettier --check .` → `pnpm lint` → `pnpm typecheck` → `pnpm test`.
- Dùng subagent `coder`, sau đó review (`caveman-review`/reviewer) và commit chỉ file trong phạm vi.
- Mọi thay đổi UI đều cần test hiện có + regression nhỏ nếu cần.

## Phương án
1. **Được chọn (hướng 2): chỉ restyle profile + InviteCard.** Không đổi route, không đổi backend, không thêm share link model. Ít rủi ro, vẫn hoàn tất UI.
2. **Không chọn (hướng 1): tạo `/share`.** Wireframe share có read-only share/thu hồi nhưng backend không hỗ trợ; sẽ phải disable/giả lập.
3. **Không chọn: restyle đầy đủ nhưng không nối logic.** Dễ bịa data/action, vi phạm honesty.

## Thiết kế
### Profile `/user/profile`
- Header `Hồ sơ cá nhân`, eyebrow `Tài khoản`, action mời người mới trỏ đến `/user` hoặc `InviteCard` hiện có, không trỏ `/share`.
- Layout responsive: sidebar trái card avatar + info + danger zone; cột phải form + security.
- Avatar nhỏ gọn hơn, giữ nút đổi ảnh + preview + validation hiện có.
- Tái cấu trúc visual bằng `Card`, `Tabs`, `Badge`, `Separator`; không thêm field mới không có data.
- Giữ `Tóm tắt hoạt động`, `Dung lượng lưu trữ`, `Bảo mật`, `DeleteAccountCard`.
- Không thêm `Nhóm & vai trò` fake; group UI còn ở `/user/groups` / people table. Nếu cần, link sang trang có sẵn.

### InviteCard
- Visual theo wireframe `share.html` phần `Link mời vào nhóm`.
- Title `Mời thành viên`, badge `7 ngày`, link readonly, copy, expiry `Link hết hạn sau 7 ngày`, button `Tạo link mời`.
- Giữ permission `isViewer`, pending, error toast, `CreateInviteLinkAction`, normalizeResult, preview URL.
- Không thêm read-only share card / revoke / active links.

### Share wireframe
- `share.html`, `share-view.html`, `profile.html` không sửa.
- Read-only share/thu hồi không triển khai vì không có backend.

## Verify Playwright full flow
- Hiện không có `@playwright/test`, `playwright.config.*`, e2e folder trong `project/frontend`.
- Sau khi UI + Vitest gate xanh, kiểm tra Playwright. Nếu chưa cài, không tự suy diễn pass; cần báo hoặc hỏi trước khi thêm dependency/config.
- Mục tiêu flow: `/user/profile` render, avatar action, update form smoke, security navigation, delete account dialog, `InviteCard` create/copy states khi có backend/invite data.
