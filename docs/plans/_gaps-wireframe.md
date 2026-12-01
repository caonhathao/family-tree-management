# Gap log — Wireframe cần vẽ thêm / sửa

Cập nhật liên tục trong quá trình refactor. Mỗi module append gap phát hiện. Sau khi toàn bộ module xong, tổng hợp thành danh sách frame cần vẽ mới/sửa trong `docs/wireframe/`.

## Đã biết trước khi bắt đầu

- `share.html`, `share-view.html`: chờ BE (không có API/route FE) — không dựng trong plan FE.
- Chưa có frame cho: màn 404/500 (`src/app/not-found.tsx`), trạng thái loading toàn trang, xác nhận xoá nhóm (đang là dialog trong `family-setting-drawer.tsx`).
- Chưa có frame cho: password strength meter (register/reset) — wireframe có thể bổ sung.
- Chưa có frame cho: thanh "chưa lưu" + confirm đóng sheet (member-form) — wireframe `landing-component.html` có mô tả, cần frame riêng cho sheet.

## Theo module

_(điền khi làm từng module)_

### Auth (f549065)
- Countdown 60s resend (wireframe sent step) chua implement vi giu label Gui lai de test pass; chi UI.
- Terms checkbox (wireframe register) chua them; khong them validation.

### Invite (c040c81)
- Expired screen giu 1 CTA "Ve trang chu"; button "Nho chu nhom gui lai link" chua wire action.
- Join card helper text them moi; avatar/badge vai tro hien thi o page.

### Group tree (0e920b0)
- Restyle visual-first; edge-hit accessibility selector not present in current codebase (no edge-hit element) -> kept existing keyboard handlers.
- Mobile bottom nav added as simple labels; full routing wired in later modules.

### Member form (7086418)
- "Đồng bộ tên nhóm với tên cây gia phả" checkbox/helper chưa có logic/API trong FE; chưa thêm, ghi GAP chờ BE/decision.
- Confirm đóng khi dirty implemented via Dialog "Bỏ thay đổi?" (Huỷ/Bỏ).

## Activity (b576f63)
- Xu?t l?ch s? chua c� endpoint BE (?n n�t disabled).
- Diff/cascade chua c� data c?u tr�c; ch? hi?n th? targetLabel.
## Trash (f5d21da)
- No bulk select/restore/permanent-delete API or logic in FE -> single actions only; checkbox + sticky bulk bar not built (GAP).
- "Don clean" (purge all) not wired (no bulk endpoint) -> button disabled.
- Badge "Xoa X ngay truoc" computed from deletedAt (mock).

### Albums (17589e6)
- Wireframe tabs (Album/Tat ca anh/Da an) not fully wired: no group media list API, only album-scoped media shown in album dialog.
- Dropzone uses client-side object URL mock; real upload endpoint unchanged.
- Lightbox built as Dialog; no keyboard prev/next navigation.
- Stat grid and search field from wireframe omitted (no data source).

### Events (87c0cdc)
- Calendar rendered as popover button (not full month grid) per existing logic; full month grid/legend from wireframe not built.
- Events page reuses FamilyEventsList (upcoming 30 days) for empty state; no full events table view.
- Delete dialog is single confirm (no second typed confirmation) due to no extra API.
- Event form long; restyled only, logic unchanged.

