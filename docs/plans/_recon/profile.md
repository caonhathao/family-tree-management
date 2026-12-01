# Recon: profile

Nguồn: `docs/wireframe/profile.html` + `assets/ui.css` + `assets/ui.js` ↔ `project/frontend/src/app/user/**`.
Chỉ đọc. Không có thay đổi code. Mọi "chưa xác nhận" = chưa đọc được BE/payload thật.

## 1. Wireframe inventory

Shell: `body[data-shell="app"][data-screen="profile"]` → `ui.js:mountShell()` dựng topbar + sidebar + bottom-nav quanh `#wf-main-content.wf-page`. Không có markup shell trong file.

**page-head** (`.page-head` → `.page-head-copy` + `.page-actions`)
- eyebrow `Tài khoản`; h1 `.page-title` `Hồ sơ cá nhân`
- action: `.btn[data-variant=outline][data-size=sm]` icon share → `Mời người mới` → `share.html?role=owner`

**`.grid-side`** = 2 cột: trái `.stack` (2 card), phải 1 card `data-tabs`.

Cột trái, card 1 (không header):
- `.avatar[data-size=xl][data-color=1]` chữ "A"; tên `.text-lg font-bold`; email `.text-sm muted`
- `.badge[data-tone=primary]` icon shield-check `Chủ nhóm`
- `.btn[outline][sm]` icon camera `Đổi ảnh đại diện` (toast "Chọn ảnh đại diện")
- `.sep-h`; 3 dòng `.text-sm` label muted ↔ value: `Nhóm`/`Nhà họ Nguyễn – Trần`, `Tham gia`/`11/11/2026`, `Đóng góp`/`37 thay đổi · 12 ảnh`

Cột trái, card 2 (`border-color: destructive 35%`):
- `.card-header` title `Vùng nguy hiểm` + desc `Không thể hoàn tác.`
- `.btn[destructive][sm]` icon trash `Xoá tài khoản` → mở `dlg-delete-account`

Cột phải card `[data-tabs][data-tab-default=info]`:
- `.tabs-list` 3 `.tabs-trigger` (icon + label): `Thông tin` (user), `Bảo mật` (lock), `Nhóm & vai trò` (users)
- panel `info`: `<form data-wireframe-form data-toast-title="Đã lưu hồ sơ">` `.stack`
  - `.field-row`: `Họ và tên` (input), `Ngày sinh` (input type=date)
  - `.field`: `Email đăng nhập` (type=email)
  - `.field-row`: `Số điện thoại`, `Quê quán`
  - `.field`: `Tiểu sử ngắn` (`textarea`)
  - `.flex.justify-end` → `.btn[default]` icon save `Lưu thay đổi`
- panel `security`: 4 row `flex items-center justify-between flex-wrap p-3` (border + radius-lg)
  1. icon key · `Mật khẩu` / `Đổi lần cuối 11/11/2026` · `.btn[outline][sm]` `Đổi mật khẩu`
  2. icon mail · `Email đăng nhập` / `an.nguyen@nha-ho.vn · đã xác thực` · `.btn[outline][sm]` `Đổi email`
  3. icon shield-check · `Đăng nhập Google` / `Đã liên kết` · `.badge[success]` icon check-circle `Đã liên kết`
  4. icon logout · `Phiên đăng nhập` / `3 thiết bị đang hoạt động` · `.btn[outline][sm]` toast warning `Đăng xuất tất cả`
- panel `group`:
  - `.card-head-row` title `Người cùng nhóm · 5` + `.btn[default][sm]` icon user-plus `Mời người mới` (`data-perm="invite.create"`)
  - `.table-wrap > table.table` 5 cột: `Thành viên` `Email` `Vai trò` `Tham gia` (trống)
    - owner: `.avatar[sm][color=1]` + `.cell-strong` tên + `.text-xs muted` `(bạn)`, `.badge[primary]` `Chủ nhóm`, không action
    - editor: `.select` inline (`Biên tập viên`/`Người xem`, height 2rem, width auto) + `.btn[ghost][icon-sm]` icon check (toast "Đã lưu vai trò")
    - viewer ×3: `.badge[muted]` `Người xem` + `.btn[ghost][icon-sm]` icon edit (toast "Đổi vai trò")
  - `.card-head-row` title `Chuyển quyền sở hữu` + `.btn[outline][sm]` icon refresh `Chuyển quyền` (`data-perm="transfer"`)

**Dialog `dlg-transfer`** (`.overlay` + `.dialog`, max-width 32rem): title `Chuyển quyền sở hữu nhóm`, desc `Sau khi chuyển, bạn không còn là Chủ nhóm nữa.`, nút X; `.field` `Người nhận` = `.select` 3 option `Tên (Vai trò)`; `.banner[data-tone=warn]` icon alert `Không thể hoàn tác.`; footer `Huỷ` / `.btn[default]` icon check `Xác nhận chuyển` (toast warning).

**Dialog `dlg-delete-account`**: title `Xoá tài khoản của bạn?`, desc `Xoá tài khoản sẽ xoá cả cây gia phả.`; `.banner[danger]` `Không thể hoàn tác.`; `.field` label `Gõ XOÁ TÀI KHOẢN để xác nhận` + input placeholder `Viết chính xác cụm trên`; footer `Huỷ` / `.btn[destructive]` icon trash `Xoá tài khoản`.

Hành vi `ui.js`: tabs client-side (`data-state=active|inactive`), dialog mở/đóng qua `data-dialog-open/close`, Escape đóng, form submit chỉ `toast()` — **không gọi API**.

## 2. Code hiện tại

| Path | Dòng | Vai trò / primitives | Khác wireframe |
|---|---|---|---|
| `app/user/layout.tsx` | 36 | `SidebarProvider` (`--sidebar-width:12.5rem`), `SideBarProfile`, `SidebarInset` + header (`SidebarTrigger`, `Separator`, text cứng `Hồ sơ cá nhân`), `main.overflow-hidden` | Không page-head/eyebrow; title cứng cho cả 3 route; không có cột trái/tabs |
| `app/user/profile/page.tsx` | 27 | server, `getUserDetailAction("self")`, lỗi → div text, `Suspense`+`LoaderModule` | Lỗi không phải empty-state chuẩn |
| `app/user/profile/profile-content.tsx` | 275 | client; avatar box 240–320px `Image fill rounded-lg` + tooltip `Đổi ảnh`; `UpdateUserForm`; `Separator`; block "Tóm tắt hoạt động" (groups/invites, `(in progress)`), "Dung lượng lưu trữ" (rỗng); block "Bảo mật" 2 link mũi tên → `/user/secure`; `DeleteAccountCard` | Không grid-side, không card, không badge vai trò, không tab; nhiều block không có trong wireframe |
| `profile/components/forms/update-user.tsx` | 309 | RHF+zod `UserSchema`; `Field/FieldGroup`; `fullName`; `dateOfBirth` qua `Popover`+`Calendar`; `memorableName`; `address`; bio; `Hủy bỏ`/`Cập nhật`+spinner; dispatch `setProfile` | Nhãn khác ("Tên của bạn là:"…), không email, không SĐT, không textarea tiểu sử, nút khác |
| `profile/components/forms/bio-user.tsx` | 145 | Danh sách chủ đề động (7 key) + `Select` "Thêm chủ đề…" + nút xoá | Wireframe chỉ 1 textarea |
| `groups/page.tsx` | 33 | server `getAllGroupAction`, lỗi → div | — |
| `groups/_components/groups-content.tsx` | 35 | grid 2/3/5 cột + h2 `Danh sách nhóm`; empty `Bạn chưa tham gia nhóm nào.` | Wireframe tab là bảng member, không phải grid |
| `groups/_components/group-card.tsx` | 111 | `Card` name/description + `Xem nhóm` → `/group?groupId=` + `Rời nhóm` (`AlertDialog`) | `handleQuitGroup` chỉ đóng dialog — **no-op** (comment F6: entry đã bỏ) |
| `secure/page.tsx` | 26 | `getAllLinkedAuthProviders` → `SecureContent`; lỗi → `LoaderModule` vĩnh viễn | Trạng thái lỗi treo |
| `secure/secure-content.tsx` | 342 | 2 cột `lg:flex-row`: "Phương thức xác thực" (grid 2: `ProviderRow` + unlink AlertDialog, `AddNewAuthForm`); "Tùy chọn bảo mật" (grid 2: Đổi mật khẩu/Đổi email/`ViewLoginInfo`/Xóa tài khoản + input password nếu có password); phải: "Lịch sử đăng nhập" + `DataTable` | Không phải 4 row list; không có "phiên đăng nhập"/"đăng xuất tất cả"/"đổi lần cuối" |
| `secure/_components/forms/change-password.tsx` | 136 | old/new/confirm + show/hide + Toaster | Khớp dialog, khác style |
| `secure/_components/forms/change-email.tsx` | 114 | `newEmail` + password + show/hide | Wireframe chỉ nút "Đổi email" |
| `secure/_components/forms/base-auth.tsx` | 131 | password+confirm → `createNewBaseAuth` | — |
| `secure/_components/forms/add-new-auth.tsx` | 167 | Select GOOGLE/USER → `BaseForm` hoặc `GoogleLogin` (`linkGoogleAction`) | — |
| `secure/_components/forms/view-login-info.tsx` | 287 | 2 bước unlock (password/Google) → danh sách account + `Ẩn`/`Đóng` | Không có trong wireframe |
| `secure/_components/table/data-table.tsx` | 415 | tanstack: IP/Thiết bị/Loại/Xác thực bởi/Thời gian, column visibility, page size, phân trang; `getAllAuthLogs` | Không có trong wireframe |
| `_components/delete-account-card.tsx` | 162 | card inline, phrase `XOACUATKHOAN`, `Input`, `deleteAccountAction`, `router.push("/")` | Wireframe: dialog trong "Vùng nguy hiểm", phrase `XOÁ TÀI KHOẢN` |
| `_components/account-card.tsx` | 202 | avatar 64px + input "Tên hiển thị" + banner ảnh ghim + link mật khẩu + lưu | **Orphan** (chỉ test import) |
| `_components/people-table.tsx` | 354 | table 3 cột (Người/Vai trò/actions), `RoleDialog` + `TransferDialog`, dynamic action lookup | **Orphan**; gần wireframe nhất nhưng thiếu Email/Tham gia |
| `_components/role-dialog.tsx` | 194 | radio EDITOR/VIEWER + note + confirm | Wireframe: select inline |
| `_components/transfer-dialog.tsx` | 185 | list hệ quả + `Checkbox` "Tôi hiểu…" + destructive | Wireframe: select người nhận + banner warn |
| `_components/group-card.tsx` | 201 | name + role text + member count | **Orphan** |
| `_components/invite-card.tsx` | 247 | tạo link mời, token, copy, preview, expiry | **Orphan** |
| `_components/sidebar/sidebar-profile.tsx` | 148 | 4 group / 8 link; 5 link không có route: `/user/invite-list`, `/user/storage`, `/user/trash`, `/user/support`, `/user/feadback` | Sidebar khác wireframe shell; 5 link → 404 |

Orphan xác nhận bằng grep import: `account-card`, `_components/group-card`, `invite-card`, `people-table` chỉ được test import; `role-dialog`/`transfer-dialog` chỉ được `people-table` import. Chỉ `delete-account-card` được `profile-content` dùng thật.

Map wireframe → code:

| Wireframe | Route/component thật | Ghi chú |
|---|---|---|
| page-head | `layout.tsx` header | thiếu eyebrow + action |
| Cột trái card tóm tắt | `profile-content.tsx` (avatar) + `update-user.tsx` | không phải card, không badge/meta |
| Tab Thông tin | `/user/profile` (`profile-content` + `update-user` + `bio-user`) | không có tab |
| Tab Bảo mật | `/user/secure` (`secure-content` + 6 form + `data-table`) | route riêng, layout khác hẳn |
| Tab Nhóm & vai trò | `/user/groups` (`groups-content` + `group-card`) | không có bảng member/chuyển quyền; `people-table` orphan không route |
| Dialog chuyển quyền | `transfer-dialog.tsx` (qua `people-table`, orphan) | không reachable |
| Dialog xoá tài khoản | `delete-account-card.tsx` (inline) + `secure-content` AlertDialog | 2 bản, khác wireframe |

Primitives sẵn có: `tabs`, `card`, `table`, `badge` (variant primary/success/muted/danger/outline), `alert-dialog`, `dialog`, `avatar`, `empty-state`, `skeleton`, `field`, `textarea`, `select`, `checkbox`, `separator`, `tooltip`. Token: `--brand-*`, `--destructive` trong `app/globals.css`.

## 3. Bảng lệch

| # | Tab/Màn | Wireframe | Code hiện tại | Việc cần làm | Ước lượng |
|---|---|---|---|---|---|
| 1 | Toàn trang | 1 trang, 3 tab client-side | 3 route riêng + sidebar dọc | Tab-link (`Tabs` + `Link`) đặt trên 3 route, giữ route (constraint: không đổi route) | M |
| 2 | Toàn trang | `.page-head` eyebrow `Tài khoản` + h1 | header layout text cứng `Hồ sơ cá nhân` | Component page-head theo route (title map) | S |
| 3 | page-head | `Mời người mới` → share | không có | Chưa có route/endpoint share → ẩn hoặc trỏ `/user/groups` (quyết định ở plan) | S |
| 4 | Cột trái | Card avatar xl + tên + email + badge `Chủ nhóm` + meta Nhóm/Tham gia/Đóng góp | Avatar box vuông rời + form; không badge/meta | Dựng card tóm tắt (data: `groups`, `invites`; vai trò + ngày tham gia **chưa có**) | M |
| 5 | Cột trái | Nút `Đổi ảnh đại diện` outline sm trong card | Button icon-sm tooltip `Đổi ảnh` góc ảnh | Đổi sang nút chữ trong card, giữ `accept`/validate | S |
| 6 | Tab Thông tin | Họ tên, Ngày sinh, Email, SĐT, Quê quán, Tiểu sử (textarea) | fullName, dateOfBirth, memorableName, address, bio động 7 chủ đề | Field-row 2 cột; email readonly; SĐT + textarea = **GAP**; quyết định giữ bio động hay textarea | M |
| 7 | Tab Thông tin | Nhãn `Họ và tên`, `Ngày sinh`, `Quê quán` | `Tên của bạn là:`, `Sinh nhật của bạn là:`, `Bạn sống ở đâu?` | Đổi copy | S |
| 8 | Tab Thông tin | 1 nút `Lưu thay đổi` + icon save | `Hủy bỏ` + `Cập nhật` + spinner | Đổi layout/copy, giữ spinner + reset | S |
| 9 | Tab Bảo mật | 4 row list (Mật khẩu/Email/Google/Phiên) | 2 cột: grid provider + grid 4 nút dialog + bảng log | Restyle thành row list; dialog giữ nguyên; log table chuyển xuống dưới (không có trong frame) | L |
| 10 | Tab Bảo mật | `Đổi lần cuối`, `đã xác thực`, `3 thiết bị`, `Đăng xuất tất cả` | không có | **GAP** API; chỉ render khi có data, còn lại ẩn | M |
| 11 | Tab Nhóm & vai trò | Bảng 5 cột + select role + chuyển quyền | Grid card nhóm | Wire `people-table` (restyle 5 cột) vào route; chọn nhóm khi nhiều nhóm | L |
| 12 | Tab Nhóm & vai trò | Badge primary/muted cho vai trò | Text thuần | Dùng `Badge` variant primary/muted | S |
| 13 | Tab Nhóm & vai trò | Cột Email + Tham gia | PeopleTable 3 cột | **GAP** data (member email/createdAt) → ẩn cột hoặc chờ BE | M |
| 14 | Tab Nhóm & vai trò | Select inline + nút check lưu | `RoleDialog` radio + confirm | Chọn: giữ dialog (an toàn) hoặc select inline; nếu inline phải giữ `role=radio`/testid cho test | M |
| 15 | Dialog chuyển quyền | Select người nhận + banner warn | Chọn từ row + checkbox ack + destructive | Thêm select (khi mở từ nút header), banner warn, copy | M |
| 16 | Xoá tài khoản | Dialog, phrase `XOÁ TÀI KHOẢN`, trong card `Vùng nguy hiểm` | Card inline phrase `XOACUATKHOAN` + AlertDialog dùng password | Gom 1 chỗ (dialog trong danger zone); phrase vs password = **GAP** API | M |
| 17 | Cột trái | Card `Vùng nguy hiểm` viền destructive | `DeleteAccountCard` cuối trang | Dựng danger-zone card, bỏ block "Tóm tắt/Dung lượng" | S |
| 18 | Sidebar | Nav shell đầy đủ | 5 link không có route (404) | Ẩn/disable link chưa có, hoặc tạo stub (ngoài scope wireframe) | M |
| 19 | Empty/loading/error | Frame không vẽ | `LoaderModule` + text; secure lỗi treo loader | Empty-state + skeleton + lỗi tiếng Việt (review focus #5) | S |
| 20 | `/user/groups` | — | `Rời nhóm` no-op | Bỏ nút hoặc disable kèm tooltip (F6) | S |

## 4. File cần tạo/sửa

| Path | Loại | Trách nhiệm |
|---|---|---|
| `app/user/_components/profile-page-head.tsx` | mới | eyebrow + h1 + slot action; title theo route |
| `app/user/_components/profile-tabs.tsx` | mới | 3 tab-link (Thông tin/Bảo mật/Nhóm & vai trò), active theo pathname |
| `app/user/layout.tsx` | sửa | header dùng page-head/title map; giữ SidebarProvider |
| `app/user/profile/profile-content.tsx` | sửa | `.grid-side` 2 cột; card tóm tắt + danger zone + tabs; bỏ block thừa |
| `app/user/profile/components/forms/update-user.tsx` | sửa | field-row wireframe, email readonly, copy, nút save |
| `app/user/profile/components/forms/bio-user.tsx` | sửa | style theo card/field (logic giữ) |
| `app/user/_components/account-summary-card.tsx` | mới | avatar xl, tên/email, badge vai trò, meta rows |
| `app/user/_components/danger-zone-card.tsx` | mới | card viền destructive + trigger dialog |
| `app/user/_components/delete-account-card.tsx` | sửa | chuyển inline → dialog (giữ testid/placeholder hoặc cập nhật test) |
| `app/user/secure/secure-content.tsx` | sửa | 4 row list, dialog giữ; log table xuống dưới |
| `app/user/groups/_components/groups-content.tsx` + `group-card.tsx` | sửa | card + badge vai trò, bỏ no-op |
| `app/user/_components/people-table.tsx` | sửa | table 5 cột wireframe, wire route, giữ testid `role-confirm`/`transfer-confirm` |
| `app/user/_components/role-dialog.tsx` / `transfer-dialog.tsx` | sửa | banner/select/copy theo wireframe |
| `app/user/_components/sidebar/sidebar-profile.tsx` | sửa | chỉ link có route |
| `app/user/_components/{account-card,group-card,invite-card}.tsx` | xoá? | orphan — quyết định xoá kèm test (tránh 2 nguồn sự thật) |
| `app/user/groups/[groupId]/page.tsx` (nếu chọn route riêng) | mới | trang member của 1 nhóm — **chưa chốt**, xem GAP #11 |

## 5. Test hiện có

| Test | Assert | Sẽ vỡ khi |
|---|---|---|
| `_components/account-card.test.tsx` (89) | render tên/email; label `Tên hiển thị`; nút `/lưu/i` gọi `UpdateUserInfoAction("u1",{fullName})`; nút `/đổi ảnh/i`; link `/mật khẩu/i` href `/user/secure`; text `/không làm đổi ảnh đã ghim trên cây/i` | Xoá/thay `account-card`, đổi label input, đổi copy banner, đổi payload action |
| `_components/group-card.test.tsx` (29) | text tên nhóm; `data-testid=group-role` chứa `OWNER`; `group-member-count` = 3 | Xoá orphan hoặc bỏ testid (nếu giữ component) |
| `_components/invite-card.test.tsx` (58) | nút `Tạo link mời` có/không theo role; `invite-token` value; `copy-invite-button`; `invite-preview-link`; `invite-expiry` chứa `hết hạn` | Xoá orphan hoặc đổi testid/copy |
| `_components/people-table.test.tsx` (70) | render 3 người; click `Đổi vai trò` → `radio` `/người xem/i` → `role-confirm` → gọi `updateMemberRoleAction`; owner → `role-confirm` disabled; transfer: label `/tôi hiểu/i` + `transfer-confirm` enabled → gọi `transferOwnershipAction` | Đổi sang select inline (mất `radio`), bỏ checkbox ack, đổi/ xoá `data-testid` |
| `_components/delete-account-card.test.tsx` (49) | `placeholder="XOACUATKHOAN"`, nút `/xóa tài khoản/i` disabled→enabled theo phrase; gọi `deleteAccountAction`; `push("/")` | Đổi phrase sang `XOÁ TÀI KHOẢN`, chuyển sang dialog (nút không còn phụ thuộc input), đổi `router.push` → `window.location` |

Không có test cho `profile-content`, `update-user`, `secure-content`, `data-table`, `groups/*` → restyle các file này không cần sửa test, nhưng phải tự thêm test cho hành vi mới (empty state, dialog).

## 6. GAP (thiếu BE/data)

1. **Số điện thoại**: `IUserInfoDto` chỉ `fullName, dateOfBirth, biography, memorableName, address, avatar`. Không có `phone` → không render được field `Số điện thoại` (chưa xác nhận BE schema có field khác).
2. **Quê quán**: chỉ có `address`; nhãn "Quê quán" khác nghĩa "Nơi ở" — chưa xác nhận dùng chung được.
3. **Email readonly + trạng thái xác thực**: `IResponseUserDto` có `emailVerified?` nhưng chưa xác nhận `getUserDetailAction("self")` trả field này; "đã xác thực" có thể không có data.
4. **`Đổi lần cuối` (mật khẩu)**: không có `passwordChangedAt` trong DTO/endpoint → không hiển thị được.
5. **Phiên đăng nhập / `Đăng xuất tất cả`**: `api-client.lib.ts` chỉ có `auth.logOut` (1 phiên). Không có list session, không có revoke-all → 2 phần tử wireframe không dựng được.
6. **Đóng góp (`37 thay đổi · 12 ảnh`)**: profile chỉ trả `groups`, `invites`. Không có count activity/media theo user.
7. **Dung lượng lưu trữ**: không có endpoint quota (hiện block rỗng trong code).
8. **Bảng member**: `IResponseGroupFamilyDetailDto.groupMembers` = `membershipId, userId, name, role, pinnedMemberId` — thiếu `email`, `createdAt/joinedAt` → cột Email/Tham gia không có data.
9. **Vai trò + ngày tham gia của tôi**: `getAllGroupAction` trả `IResponseGroupFamiliesDto` **không** có `role`/`memberCount`; muốn hiện badge `Chủ nhóm` + "Tham gia" phải gọi `getDetailGroupAction` từng nhóm (N+1) hoặc BE thêm field (chưa xác nhận).
10. **Xoá tài khoản bằng cụm xác nhận**: `deleteAccountAction` nhận `{ password? }`; không có confirm-phrase. Wireframe `Gõ XOÁ TÀI KHOẢN` > khả năng API → giữ password, ghi gap.
11. **Tab `Nhóm & vai trò` cần "nhóm hiện tại"**: wireframe giả định 1 nhóm đang chọn; code không có khái niệm current group trong `/user/**`. Cần chốt: route `/user/groups/[groupId]`, select nhóm trong tab, hay embed bảng vào từng card. **Chưa xác nhận**.
12. **`Mời người mới` ở page-head**: `share.html` không có route/endpoint (đã ghi trong `00-overview.md`); `invite` chỉ có `POST /invite` cần `groupId` → nút này không có đích hợp lệ.
13. **Sidebar 5 link chết**: `/user/invite-list`, `/user/storage`, `/user/trash`, `/user/support`, `/user/feadback` không có page (FE gap, không phải BE).
14. **Rời nhóm**: BE còn `groupMember.deleteGroupMember` (`DELETE /member/:groupId/:memberId`) nhưng FE đã bỏ entry theo F6 → nút hiện tại no-op; không thêm lại nếu chưa có quyết định.
