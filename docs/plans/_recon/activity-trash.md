# Recon: activity + trash

> Nguồn: `docs/wireframe/{activity,trash}.html` (147 dòng/file), `assets/ui.css` + `ui.js`; code `project/frontend/src`, BE `project/backend/src/modules/{activity,trash,media}`. Chưa chạy pnpm/test — mọi kết luận test là suy luận từ code, ghi rõ "chưa xác nhận".

## 1. Wireframe inventory

### 1.1 `activity.html` — "Lịch sử thay đổi" (`data-screen="activity"`, role owner)
| # | Block | Copy / chi tiết | Class wireframe |
|---|---|---|---|
| 1 | Page head | eyebrow `Quản trị · Nhà họ Nguyễn – Trần`; h1 `Lịch sử thay đổi`; actions: `Làm mới` (outline/sm, toast "Đã làm mới"), `Xuất lịch sử` (default/sm, `data-perm="import.export"`, toast "Đã xuất lịch sử") | `.page-head/.page-head-copy/.eyebrow/.page-title/.page-actions` |
| 2 | Toolbar | input search icon placeholder `Tìm theo tên người thực hiện…`; select `Tất cả hành động` + 6 nhãn tiếng Việt (Thêm/Sửa/Xoá thành viên, Thêm quan hệ, Đổi sơ đồ, Đổi vai trò); select `Tất cả đối tượng` (Thành viên/Quan hệ/Gia đình/Ảnh); input date `Từ ngày`=2026-11-01, `Đến ngày`=2026-11-29; `Áp dụng` (default/sm), `Đặt lại` (ghost/sm) | `.toolbar/.input-icon/.input/.select` |
| 3 | Card + tabs | tabs `Tất cả` / `Dữ liệu cây` / `Ảnh & sự kiện`, mặc định `all` | `.card[data-tabs]/.tabs-list/.tabs-trigger/.tabs-panel` |
| 4 | Panel "Tất cả" | timeline nhóm theo ngày: `.divider-label` = `Hôm nay · 29/11/2026`, `28/11/2026`; mỗi ngày có rail + dot icon (edit / trash) + line | `.timeline/.timeline-day/.timeline-rail/.timeline-dot/.timeline-line/.timeline-body` |
| 5 | Timeline item (5 mẫu) | hàng 1: avatar sm (chữ cái, data-color 1..4) + tên actor + badge (`Sửa thành viên` primary, `Ẩn ảnh` tertiary, `Xoá thành viên` danger, `Thêm quan hệ` primary, `Thêm sự kiện` tertiary, `Đổi sơ đồ`/`Đổi vai trò` primary); hàng 2 `.timeline-text`; optional `.timeline-cascade` = `↳ Xoá kéo theo 2 quan hệ cha / mẹ và 1 ảnh đã ghim`; giờ bên phải `text-xs muted` (09:12, 08:40, 16:05, `Hôm qua`, `26/11`) | `.timeline-item/.timeline-actor/.timeline-text/.timeline-cascade/.diff-old/.diff-new/.avatar[data-size=sm][data-color]/badge[data-tone]` |
| 6 | Diff inline | `Tên: "Nguyễn M. Khôi" → "Nguyễn Minh Khôi"`; `Trần Văn Bình: Người xem → Biên tập viên` | `.diff-old` (gạch ngang, destructive) / `.diff-new` (primary, đậm) |
| 7 | Panel "Dữ liệu cây" | 2 item ngày 28/11: `Đổi sơ đồ` "Sắp xếp lại 12 node theo 4 thế hệ"; `Đổi vai trò` diff viewer→editor | như trên |
| 8 | Panel "Ảnh & sự kiện" | 2 item, không divider ngày: `Tải ảnh` "6 ảnh mới vào album…" (Hôm qua), `Sửa album` diff tên album (26/11) | như trên |
| 9 | Footer | `Tải thêm` outline/sm full width, icon chevron-down | `.btn.w-full` |

### 1.2 `trash.html` — "Thùng rác" (`data-screen="trash"`, role owner)
| # | Block | Copy / chi tiết | Class wireframe |
|---|---|---|---|
| 1 | Page head | eyebrow `Kho lưu trữ`; h1 `Thùng rác`; action `Dọn sạch` (outline/sm, `data-perm="trash.purge"`, mở dialog `dlg-purge-all`) | `.page-head…/.page-actions` |
| 2 | Banner cảnh báo | icon alert + `Xoá vĩnh viễn không hoàn tác.` | `.banner[data-tone="warn"]` |
| 3 | Card head | tabs đếm số: `Của tôi · 4` / `Tất cả · 6` / `Khi trống` (panel empty); segmented 2 nút grid (active) / list (toast "Chế độ danh sách") | `.card-head-row/.tabs-list/.tabs-trigger/.segmented` |
| 4 | Grid ảnh | `media-grid` auto-fill min 10rem; card = thumb 4:3 (data-tone 2/3/4 hoặc mặc định) + `media-title` = tên file (`Giỗ ông 2025 (3).jpg`, `.webp`) + `media-sub` = `Xoá bởi bạn · 28/11/2026` (panel Tất cả rút gọn `28/11`, người khác: `Xoá bởi Lê Thị Hoa`) + actions phải: `Khôi phục` outline/xs (toast) và nút icon-sm ghost trash (mở `dlg-purge`) | `.media-card/.thumb/.media-info/.media-title/.media-sub/.media-actions` |
| 5 | Quyền từng item | item không phải của mình (dlg-purge-all chỉ áp cho ảnh của bạn) **chỉ có nút xoá**, không có `Khôi phục` | — |
| 6 | Empty panel | icon tròn trash, title `Thùng rác đang trống`, `Ảnh bạn xoá sẽ hiện ở đây.`, link `Về album ảnh` (outline/sm, tới albums) | `.empty/.empty-icon/.empty-title` |
| 7 | Dialog purge | title `Xoá vĩnh viễn ảnh này?`, desc `Không thể khôi phục.`, nút X (dialog-close); hộp preview: thumb sm + tên file + `Xoá 28/11/2026 · 1,8 MB`; footer `Huỷ` outline / `Xoá vĩnh viễn` destructive (toast warning) | `.dialog/.dialog-header/.dialog-title/.dialog-description/.dialog-footer` |
| 8 | Dialog purge-all | title `Dọn sạch 4 ảnh của bạn?`, desc `Thao tác này áp dụng cho toàn bộ ảnh do bạn xoá.`, banner danger `Không thể hoàn tác.`, footer `Huỷ` / `Dọn sạch` destructive | `.dialog + .banner[data-tone="danger"]` |

### 1.3 Primitives wireframe dùng (đã mirror trong app — xem `docs/wireframe/README.md` 26-43)
`btn[data-variant|data-size]`→`button.tsx`; `badge[data-tone]`→`badge.tsx`; `tabs*`→`tabs.tsx`; `skeleton`→`skeleton.tsx`; `empty*`→`empty.tsx`; `dialog*`→`dialog.tsx`/`alert-dialog.tsx`; `input/select`→`input.tsx`/`select.tsx`; `avatar[data-size|data-color]`→`avatar.tsx` (chưa có `data-color`). **Chưa có primitive**: `banner` (không có `alert.tsx`), `segmented` (toggle-group), `page-head/eyebrow`, `timeline*`, `media-card/thumb`, `divider-label`, `diff-old/new`.
`ui.js`: dialog chỉ mở/đóng bằng `data-dialog-open|data-dialog-close`, Esc, click overlay; toast qua `data-toast`; tabs đổi `data-state`. "Xác nhận 2 bước" trong README là pattern chung (`landing-component.html:674-688`: alert-dialog + field `Gõ XOÁ để xác nhận`); `trash.html` **không** dùng bước gõ chữ — chỉ dialog 1 bước.

## 2. Code hiện tại

| File | Dòng | Primitives / layout | Khác wireframe |
|---|---|---|---|
| `src/app/group/activity/page.tsx` | 48 | server component: đọc `searchParams.groupId`, fallback cookie→`/auth`, `redirect /invite`; chặn `groupRole === "VIEWER"` → `/group?groupId=`; render `<ActivityPage>` | Không Suspense/loading (group/page.tsx có). Chặn VIEWER là logic sẵn có — wireframe role owner, **chưa xác nhận** editor có được xem không |
| `src/app/group/_components/activity/activity-page.tsx` | 200 | client; `useState` items/nextCursor/loading + 4 filter; `listActivityAction(groupId,{cursor,limit:10,action,targetType,from,to})`; effect gọi `fetchPage(null,false)`; `handleApply` gọi lại; `handleReset` set 4 state (không refetch); layout `div.p-4.flex-col.gap-4` + `h1.text-lg.font-semibold`; label+`select`/`input[type=date]` thuần Tailwind; loading = `<p>Đang tải...`; empty = `<p>Không có thay đổi nào khớp bộ lọc`; nút `Lọc`/`Xoá lọc`/`Xem thêm` | Thiếu page-head/eyebrow/2 action; thiếu search actor; option action là **mã enum** (`PHOTO_HIDDEN`…) không nhãn tiếng Việt; không tabs; không nhóm theo ngày; nút copy `Lọc`/`Xoá lọc`/`Xem thêm` khác `Áp dụng`/`Đặt lại`/`Tải thêm`; `Xoá lọc` không refetch (phải bấm Lọc) |
| `src/app/group/_components/activity/activity-list.tsx` | 41 | `ul[data-testid=activity-list]` → `li` bo viền, hàng trên `actorName` + `<time>{item.createdAt}</time>` raw, hàng dưới `action` font-mono + `target` + `targetLabel` | Không avatar, không badge, không timeline/divider ngày, không diff, không cascade; `content` bị bỏ; thời gian raw ISO chứ không `HH:mm`/`dd/MM` |
| `src/app/group/_components/activity/activity-page.test.tsx` | 54 | 3 case: render list (`getAllByText("Nguyen Thanh Ha")`, `getAllByTestId("activity-item")`), load-more (`getByTestId("load-more")` → số item > 5), filter action (`getByTestId("filter-action")` value `PHOTO_HIDDEN` → `getByText("Anh ph_2")`) | Phụ thuộc `data-testid` + copy mock |
| `src/app/group/trash/page.tsx` | 38 | như activity nhưng **không** chặn VIEWER | Wireframe chỉ dành owner (`trash.purge`); handler xoá vĩnh viễn là quyền nguy hiểm |
| `src/app/group/_components/trash/trash-page.tsx` | 137 | client; `Button` từ ui; state items/loading/deleter (default `"all"`)/busyId; `getTrashAction(groupId, deleter)`; grid `grid-cols-2 sm:3 lg:4`; card `rounded.border.p-2`, `<img>` `h-24 object-cover`, tiêu đề = `media.id`, `Xoá bởi: {deleterName}`, 2 `Button` outline `Khôi phục` + destructive `Xoá vĩnh viễn` | Thiếu eyebrow/banner cảnh báo; `Của tôi`/`Tất cả` là 2 nút rời (không tabs có đếm, không segmented grid/list); không hiển thị tên file/ngày xoá; **xoá vĩnh viễn không confirm** (gọi action trực tiếp); không `Dọn sạch`; empty chỉ 1 dòng chữ, không icon/CTA; không skeleton; default `all` ≠ wireframe `Của tôi`; nút xoá hiện dạng chữ destructive to ≠ icon-sm ghost |
| `src/app/group/_components/trash/trash-page.test.tsx` | 53 | seed bằng `softDeleteMediaAction("ph_2"/"ph_3")`; 3 case: thấy text `ph_2`; click `Khôi phục` → `ph_2` biến mất; click `Xoá vĩnh viễn` → biến mất ngay | Gắn chặt vào id làm title và xoá 1 bước |

Bổ sung: `src/app/group/layout.tsx` bọc `<main className="h-full max-h-screen overflow-hidden">` — activity/trash dùng `p-4` không có `overflow-y-auto`, danh sách dài **có nguy cơ bị cắt** (chưa xác nhận runtime). Shell (`sidebar.tsx` `AppShell`) đã có topbar tiêu đề theo `titleMap` (`/group/activity`, `/group/trash`) nên page-head trong màn là phần phụ (eyebrow + action), tránh lặp H1.

## 3. Bảng lệch

| # | Màn | Wireframe | Code hiện tại | Việc cần làm | Ước lượng |
|---|---|---|---|---|---|
| 1 | activity | page-head eyebrow + `Làm mới` + `Xuất lịch sử` (perm `import.export`) | chỉ `h1` | Thêm head-row; `Làm mới` = refetch; `Xuất lịch sử` = chờ BE (xem GAP-3) → ẩn/disabled + tooltip | S |
| 2 | activity | Toolbar 1 hàng: search actor + 2 select + 2 date + Áp dụng/Đặt lại | Grid label dọc, thiếu search | Dựng `toolbar` responsive; thêm `Input` search (lọc client trên trang đã tải, ghi rõ giới hạn) | M |
| 3 | activity | Option select là nhãn tiếng Việt | Mã enum thô | Map `ACTION_TYPE_LABEL`/`TARGET_LABEL` (const trong module) | S |
| 4 | activity | 3 tabs lọc nhanh (Tất cả / Dữ liệu cây / Ảnh & sự kiện) | không có | Dùng `Tabs` + ánh xạ nhóm action→tab (client filter) | M |
| 5 | activity | Timeline nhóm theo ngày, divider-label, rail/dot/line | `ul` phẳng | Component `activity-timeline` + util `groupByDay`; icon theo nhóm action | M |
| 6 | activity | Mỗi item: avatar + tên + badge tone + text + giờ phải | tên + action mono + target + label | `Avatar` chữ cái + `Badge` tone theo action; format `HH:mm` / `dd/MM` / `Hôm qua` (date-fns có sẵn) | M |
| 7 | activity | Diff cũ→mới, dòng cascade | không có | Parse `content`/`targetLabel` để render diff đơn giản; cascade cần data (GAP-4) → fallback ẩn | M |
| 8 | activity | `Tải thêm` full width, outline/sm | `Xem thêm` border tự chế | Đổi copy + `Button variant=outline` | S |
| 9 | activity | Skeleton khi tải, empty có icon/CTA | `<p>Đang tải...` / 1 dòng chữ | `Skeleton` 3-5 dòng; `Empty` + mô tả | S |
| 10 | trash | eyebrow + `Dọn sạch` (perm `trash.purge`) | không có | Thêm head; nút mở dialog purge-all, gate theo role (GAP-6) | M |
| 11 | trash | Banner warn `Xoá vĩnh viễn không hoàn tác.` | không có | Primitive `Banner` (`data-tone` warn/danger/neutral) tái dùng cho cả 2 màn | S |
| 12 | trash | Tabs `Của tôi · n` / `Tất cả · n` + segmented grid/list | 2 `Button` rời, không đếm, không segmented | `Tabs` + đếm (từ data đã tải); segmented: grid active, list = no-op/toast "Chưa hỗ trợ" | M |
| 13 | trash | Card: thumb 4:3, tên file, `Xoá bởi … · dd/mm/yyyy`, actions phải (Khôi phục xs + icon trash) | `<img h-24>`, title = `media.id`, "Xoá bởi: …", 2 nút chữ | `MediaCard` dùng chung: thumb + tên (fallback id, GAP-5) + ngày xoá + actions; ẩn `Khôi phục` nếu không phải của mình | M |
| 14 | trash | Xoá vĩnh viễn mở dialog xác nhận (preview tên/ngày/size) | gọi action ngay | `AlertDialog` (hoặc dialog pattern 2 bước: gõ `XOÁ` cho bulk) | M |
| 15 | trash | `Dọn sạch` dialog bulk + banner danger | không có | Dialog + gọi endpoint purge-all (GAP-2) | M |
| 16 | trash | Empty: icon tròn + title + desc + `Về album ảnh` | 1 dòng chữ | `Empty*` + link `/group/media?groupId=` | S |
| 17 | cả 2 | Mobile ≤480: page-head wrap, toolbar wrap, grid 2 cột | Tailwind wrap một phần, grid 2 cột sẵn | Kiểm tra + `overflow-y-auto` cho `<main>`/container | S |
| 18 | cả 2 | Toast sau thao tác (khôi phục/xoá/lọc) | không có toast | `Toaster()` từ `components/shared/toast` sau mỗi action | S |

## 4. File cần tạo/sửa

| Path | Loại | Trách nhiệm |
|---|---|---|
| `src/components/ui/banner.tsx` | tạo | `Banner` + `tone` warn/danger/info/neutral (dùng cho activity info + trash warn + dialog danger) |
| `src/components/ui/page-head.tsx` | tạo | `PageHead` (eyebrow, title, actions) tái dùng cho các module sau |
| `src/components/ui/segmented.tsx` | tạo | Toggle 2 trạng thái (grid/list) theo `data-state` |
| `src/app/group/_components/activity/activity-page.tsx` | sửa | Head, toolbar, tabs, state tải/lỗi, gọi timeline |
| `src/app/group/_components/activity/activity-timeline.tsx` | tạo | Nhóm theo ngày, rail/dot, item (avatar+badge+diff+cascade+giờ) |
| `src/app/group/_components/activity/activity-labels.ts` | tạo | Map action→nhãn tiếng Việt, action→badge tone, action→nhóm tab, action→icon |
| `src/app/group/_components/activity/activity-list.tsx` | sửa/xoá | Giữ nếu còn dùng `data-testid="activity-item"`; nếu thay bằng timeline thì chuyển testid sang item mới |
| `src/app/group/_components/trash/trash-page.tsx` | sửa | Head + banner + tabs/segmented + grid `MediaCard` + dialogs + empty/skeleton + toast |
| `src/app/group/_components/trash/trash-media-card.tsx` | tạo | Card ảnh (thumb, tên, ngày xoá, quyền theo deleter) |
| `src/app/group/_components/trash/purge-dialogs.tsx` | tạo | Dialog 1 ảnh (preview) + dialog bulk `Dọn sạch` |
| `src/app/group/_components/media/media-card.tsx` | tạo (tuỳ chọn) | Nếu muốn tái dùng với `albums` module sau |
| `src/app/group/activity/page.tsx`, `src/app/group/trash/page.tsx` | sửa | Truyền `groupRole` xuống client để gate `Dọn sạch`/`Xuất lịch sử` (hiện chỉ có groupId) |
| `src/lib/format/date.lib.ts` | tạo | `formatDayLabel` (Hôm nay/Hôm qua/dd/MM/yyyy), `formatTime` (HH:mm) |

## 5. Test hiện có

| File | Assert gì | Sẽ vỡ khi |
|---|---|---|
| `activity-page.test.tsx` (3 case) | `getAllByText("Nguyen Thanh Ha")`; `getAllByTestId("activity-item")`; `getByTestId("load-more")` rồi item >5; `getByTestId("filter-action")` value `PHOTO_HIDDEN` → `getByText("Anh ph_2")` | (a) đổi/bỏ `data-testid` `activity-item`/`load-more`/`filter-action` (kế hoạch đổi sang timeline + `Tabs` → **phải giữ hoặc cập nhật testid**); (b) đổi copy "Xem thêm"→"Tải thêm" nếu test bắt theo name; (c) filter chuyển sang client-side vẫn phải trả `Anh ph_2`; (d) nếu đổi sang `phân trang page` thay `nextCursor` thì test load-more phải viết lại. **Lưu ý: hiện `listActivityAction` gọi `/api/activity/:groupId/:page/:limit` không query, trong khi mock chỉ đăng ký `/api/{groups|group|family}/:groupId/activity` → nhiều khả năng 3 test này đang fail (fetch thật localhost:3001 → catch → items rỗng). Chưa chạy test để xác nhận.** |
| `trash-page.test.tsx` (3 case) | seed `softDeleteMediaAction`, `getByText("ph_2")`, `getByRole("button",{name:"Khôi phục"})`, `getByRole("button",{name:"Xoá vĩnh viễn"})` → item mất ngay | (a) title đổi sang tên file → `ph_2` không còn; (b) thêm dialog xác nhận → click "Xoá vĩnh viễn" lần 1 **không** xoá, test fail (phải sửa: mở dialog → bấm action trong dialog); (c) `getByRole` singular vỡ nếu mock trả nhiều item cùng nút "Khôi phục"; (d) default tab `mine` vẫn ok vì mock caller = deleter, nhưng test nào seed bằng user khác sẽ ẩn nút |
| `src/app/group/tab-routes.test.tsx` | trash: `getByText(/grp_demo/)`; activity: redirect VIEWER; activity render `getByText(/grp_demo/)` | Bỏ `<p className="sr-only">{groupId}</p>` → vỡ. Giữ lại hoặc sửa test |
| `src/mocks/wireframe/medias.mock.test.ts` | `item.deleterName` truthy | Nếu sửa mock trả shape khác |

## 6. GAP (thiếu BE/data — không tự bịa endpoint)

1. **Activity filters không tới BE**: `listActivityAction` không truyền `query` (chỉ `method`), và BE `GET /api/activity/:id/:page/:limit` (`activity.controller.ts`) **không có** query param `action/target/from/to/q`. Cần BE thêm query hoặc chốt lọc client-side trên dữ liệu đã tải (ghi rõ giới hạn). Mock `/api/groups/:groupId/activity` đã hỗ trợ `action/actionType/target/targetType/from/to/limit/cursor` nhưng FE không gọi path đó.
2. **Purge-all (Dọn sạch)**: không có endpoint. BE `trash.controller.ts` chỉ có `GET /api/trash`; FE có `DELETE /api/trash/:mediaId` (mock-only, BE không đăng ký route này — BE xoá vĩnh viễn là `DELETE /api/media/:id/:target/permanent`). Cần BE: bulk purge theo user/deleter + chốt path.
3. **Export lịch sử**: không có endpoint (không có api-client, không có BE).
4. **Diff + cascade**: `ActivityLog` chỉ có `content`, `targetLabel`, `actionType`, `target` — không có cấu trúc before/after hay danh sách bản ghi kéo theo. Wireframe diff/cascade **không dựng đầy đủ được** trừ khi parse chuỗi `content` (không đảm bảo) hoặc BE thêm field.
5. **Trash data thiếu**: BE `TrashGetService` trả `{ id, url, createdAt, deletedAt }`, lọc `createBy = userId` (chỉ ảnh của mình), **không** có `deleterName`, `groupId`, tên file, dung lượng, không nhận `deleter=me|all`, không đếm. FE gọi `/api/groups/:groupId/trash` (chỉ tồn tại trong mock) → chạy BE thật sẽ 404 vì BE là `/api/trash`. Cần: BE trả `deleterName`/`groupId`/filename/size + hỗ trợ `me|all` + route theo group (hoặc FE chuyển sang `/api/trash`).
6. **Phân quyền `data-perm`**: app chưa có helper permission (chỉ `groupRole` từ `getCurrentUserAction`, dùng ở `activity/page.tsx`). `trash.purge` / `import.export` chưa map được; hiện trash không chặn VIEWER. Cần truyền role xuống client hoặc util `can(role, perm)`.
7. **Activity log không có writer**: trong `project/backend/src` chỉ có `activityLog.findMany` (+ `deleteMany` khi xoá tài khoản), không có `activityLog.create` ở service nào → dữ liệu thật gần như rỗng; tab "Ảnh & sự kiện" cũng không có action event (`events` không ghi log). Cần BE ghi log (hoặc chốt mock-only cho demo).
8. **Pagination BE sai**: `ResponseFactory.paginated({ total: res.limit })` → `hasNextPage = page < ceil(limit/limit)=1` luôn `false`; `listActivityAction` đọc `meta.pagination.hasNextPage` nên "Tải thêm" không bao giờ hiện với BE thật.
9. **Chưa xác nhận**: (a) editor có được xem activity/trash không (wireframe chỉ vẽ owner); (b) "xác nhận 2 bước" áp cho trash hay chỉ dialog 1 bước như `trash.html`; (c) grid/list ở trash có cần chế độ list thật hay chỉ trang trí; (d) `MAX` số item grid trước khi cần phân trang (wireframe không vẽ).
