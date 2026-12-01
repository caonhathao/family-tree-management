# Recon: group-tree

> Chỉ đọc. Wireframe: `docs/wireframe/group-tree.html` + `landing-component.html` (§15 shell, §4 card, §14 empty, §6 avatar, §5 badge) + `assets/ui.css` / `assets/ui.js`.
> Code: `project/frontend/src/app/group/**`. Số dòng lấy theo lần đọc thực tế.

## 1. Wireframe inventory

Thứ tự trên → dưới của `group-tree.html` (body `data-shell="app"`, `data-screen="tree"`):

1. **App shell (mount bởi ui.js)** — `.wf-topbar`: `wf-topbar-brand` (icon-btn menu, `wf-brand-mark` icon tree, `wf-brand-name` "Gia phả") + `sep-v` + `.crumbs` ("Nhà họ Nguyễn – Trần" › "Cây gia phả") + `wf-topbar-search` (placeholder "Tìm thành viên, album, sự kiện…") + theme toggle + bell có `.wf-notif-dot` + `wf-avatar-btn`. Mobile: menu mở sidebar, `wf-topbar-search` ẩn.
2. **Sidebar 3 nhóm** (`assets/ui.js` NAV): `.wf-group-switch` (avatar vuông "N", tên nhóm, "12 thành viên", "4 thế hệ", chevron-down) rồi
   - **Gia phả**: "Cây gia phả" (`nav-count 12`, đang active) · "Thành viên & quan hệ"
   - **Kho lưu trữ**: "Ảnh & album" (`nav-count 3`) · "Sự kiện" (`nav-count 2`) · "Thùng rác"
   - **Quản trị**: "Lịch sử thay đổi" · "Chia sẻ & link mời" · "Hồ sơ cá nhân"
   - `.wf-sidebar-foot`: "Danh mục wireframe", "Về trang chủ". Thu gọn icon khi `data-collapsed="true"`; <640px thành off-canvas + `.wf-sidebar-scrim`.
3. **`.page-head`**: `.eyebrow` "Không gian nhóm · Nhà họ Nguyễn – Trần", `h1.page-title` "Cây gia phả"; `page-actions`: btn outline sm "Chia sẻ" (`data-perm="share.manage"`) + btn default sm "Thêm thành viên" (`data-perm="member.edit"`).
4. **`.stat-grid`** (4 ô, 2 cột mobile / 4 cột ≥768px): "12 Thành viên", "4 Thế hệ" (tone tertiary), "3 Album ảnh" (tone muted), "2 Sự kiện tháng này" (tone tertiary).
5. **Canvas card** (`card`, padding 0.5rem, gap 0) chứa:
   - **`.tree-toolbar[data-static="true"]`** — toolbar tĩnh nằm TRONG card, không nổi đè node: "Tìm người" (ghost sm, mở `dlg-search`) · `sep-v` · "Thêm" (link member-form, perm member.edit) · "Quan hệ" (perm tree.edit) · "Sắp xếp" (perm tree.layout) · "Lưới" · `sep-v` · **"Lưu"** (default sm, perm tree.edit).
   - **`.tree-scroll.dot-grid`** (min-height 30rem, nền chấm 24px) > **`.tree-canvas`** 940×510, chứa SVG `.tree-edges` + các `.tree-node`.
   - **Edge**: mỗi quan hệ = `<g class="tree-edge" data-edge data-kind data-type data-label data-note>` gồm `.edge-hit` (stroke trong suốt 16px, `pointer-events: stroke`) + `.edge-line` (1.5px `--outline`; `data-kind="spouse"` → `--tertiary` + `dasharray 5 4`; hover/active → `--primary` 2.5px). Cạnh vuông góc, nhánh xuống con. `aria-label="Sửa quan hệ Cường và Lan với An, Bình"`.
   - **`.tree-node`**: `position:absolute`, **width 9.75rem (≈156px)**, `min-height 4rem`, `border-left: 3px solid var(--primary)` (nữ → `--tertiary`), radius lg, shadow, hover `translateY(-2px)`, `[data-selected]` ring 3px. Nội dung: `.avatar[data-size="sm"][data-color=1..6]` (chữ cái cuối) + `.tree-node-info`: `.tree-node-name` (0.8125rem/700) + `.tree-node-meta` ("1948 · Đời 1" hoặc "1975 · Chủ nhóm", 0.6875rem muted) + `.tree-node-flag` (badge tròn góc trên-phải: icon gift/calendar). `role="button"`, `tabindex=0`, `aria-label="Xem thông tin …"`, `data-gender`, `data-role`, `data-rel`.
   - **`.tree-zoom`** góc dưới-trái: 3 nút dọc (zoom-in / zoom-out / maximize "Vừa khung").
   - **`.tree-side`** góc trên-phải (ẩn <900px): card 1 "Hôm nay · 02/12" + badge `tertiary` "2" + 2 dòng badge "Sinh" (Trần Thị Lan · 74 tuổi) / "Giỗ" (Ông Nguyễn Văn Cường) + link "Xem lịch sự kiện"; card 2 "Thông tin gia đình" ("Gốc: Hải Dương · Lập cây 11/2026.") + btn outline "Tuỳ chọn gia đình".
   - **`.tree-legend`** góc dưới-phải: swatch Nam · swatch `tertiary` Nữ · swatch outline "Quan hệ cha mẹ" · icon calendar "Có sự kiện" · icon edit "Bấm để xem / sửa".
6. **`.unsaved-bar`** (sticky bottom, sau card): badge tertiary "3 thay đổi chưa lưu" + "Huỷ" (ghost sm, perm tree.edit) + "Lưu cho cả nhóm" (default sm).
7. **Dialog tìm người** `dlg-search`: title "Tìm người trong cây", `input-icon` search placeholder "Ví dụ: Khôi / 2004", label "Kết quả · 3", mỗi hàng `dropdown-item`: avatar sm + tên + badge muted năm sinh; footer "Đóng".
8. **Sheet thông tin thành viên** `sheet-node` (phải): header avatar lg + `sheet-title` tên + meta "2004 · Đời 3" + nút X; body `.node-facts`: "Vai trò → Thành viên", "Quan hệ → Con của An & Hoa"; footer btn default sm "Sửa" (perm member.edit) + outline sm "Xoá" (destructive, perm member.delete).
9. **Dialog sửa quan hệ** `dlg-edge`: title "Sửa quan hệ", description = `data-edge-label` ("An · Hoa"); field select "Loại quan hệ" (Cha mẹ – con / Vợ chồng / Anh chị em / Nhận nuôi / Khác) + textarea "Ghi chú"; footer "Huỷ" / "Lưu" (perm tree.edit).
10. **Empty state** (từ `landing-component.html` §14): `.empty` icon users, "Chưa có thành viên", "Thêm người đầu tiên để bắt đầu vẽ cây", btn "Thêm thành viên"; biến thể "Không tìm thấy kết quả" (Xoá bộ lọc) và "Không tải được danh sách" + "Thử lại".
11. **Mobile ≤640px**: sidebar off-canvas + scrim, `.wf-bottomnav` 5 mục (Cây / Ảnh / Sự kiện / Chia sẻ / Hồ sơ, item active tô `--primary` + border-top), `.tree-side` ẩn, toolbar `flex-wrap`.

## 2. Code hiện tại

| Path | Dòng | Nội dung / primitive đang dùng |
|---|---|---|
| `app/group/layout.tsx` | 30 | `SidebarProvider` + `SidebarGroupServer` + `SidebarGroupClient` + `SidebarInset` (`p-0`) + `main h-full max-h-screen overflow-hidden`. **Không có topbar/breadcrumb**, không bottom nav. |
| `app/group/page.tsx` | 37 | Server action: đọc `searchParams.groupId`, fallback cookie + `getCurrentUserAction`, redirect `/auth`/`/group?groupId=`/`/invite`; render `GroupContentWrapper` trong `Suspense` + `LoaderModule`. |
| `_components/group-content-wrapper.tsx` | 43 | `getDetailGroupAction` + `GetFamilyData` song song; lỗi → `<div>Lỗi: {message}</div>` (không empty/retry). |
| `_components/group-content.tsx` | 392 | `// @ts-nocheck`. Canvas chính: `ReactFlow` + `ReactFlowProvider` + `useNodesState`/`useEdgesState` + `<Background variant=Dots gap=20/>` + `<Controls/>`; `nodeTypes={familyNode: FamilyMemberNode}`; `connectionRadius=60`; `onConnect` tạo edge tạm `smoothstep` vàng (`#eab308`, label "TẠM"); `onEdgeClick` map `edge.id` → `draft.relationships` → `RelationshipForm`; `onNodeDoubleClick` **no-op**; `onNodeDragStop` → `layoutMoved`; `beforeunload` chặn khi draft ≠ origin. Không dùng `flow-canvas.tsx` (code trùng lặp). Vùng `fixed top-20 right-5 z-50` chứa 4 nút: Search icon (`aria-label="Tìm người trên cây"`), "Hiện lớp ẩn", `FamilyInfoDrawer`, `FamilySettingDrawer`. Container canvas `bg-slate-50`, `h-[calc(100vh-3.5rem)]`. |
| `_components/menu-editor/panel-editor.tsx` | 324 | **Toolbar nổi** `motion.div drag` (framer-motion `useDragControls`, grip `LuGripVertical`) + 1 `DropdownMenu` `side="right"`: label "Chung" → "Thêm thành viên", "Thêm quan hệ"; "Hiển thị" → "Sắp xếp sơ đồ" (perm ≠ VIEWER), "Lưới" (checkbox), "Cho phép kéo thả", "Chi tiết"; "Hành động" → "Lưu" (`disabled={!isDirty}`). Chứa `handleSaveTree` (buildOperations + `applyChangesAction`, xử lý conflict). |
| `_components/react-flow/family-member-node.tsx` | 131 | Node card: `div.relative px-4 py-2 shadow-md rounded-md border-2 bg-white`, viền **xanh dương (MALE) / hồng (FEMALE)**, highlight ring amber; avatar `<img>` từ `mockDb.media`/`https://media.mock/...` hoặc chữ cái cuối `w-8 h-8`; tên `text-sm font-bold`; dòng phụ hiển thị **raw `data.gender`** ("MALE"); `isPinned` → chấm đỏ; 4 `<Handle>` (source b/r, target t/l) `w-5 h-5 !bg-foreground` luôn hiện. Không dùng `avatarUrl`/`dateOfBirth`/`generation`. Width auto (≈150–190px), cao ≈56–72px. |
| `_components/react-flow/flow-canvas.tsx` | 91 | Bản sao canvas (props-driven) — **không được import ở đâu** (dead code). |
| `_components/family-info-drawer.tsx` | 297 | `Drawer` phải + trigger icon `MdOutlineInfo`; tabs "Thành viên"/"Sự kiện"; list `groupMembers` (avatar chữ cái, "(Chủ sở hữu)"/"(Biên soạn)", select role khi OWNER, dropdown "Xóa khỏi nhóm"), "Chuyển quyền sở hữu" inline; `FamilyEventsList`. |
| `_components/family-setting-drawer.tsx` | 241 | `Drawer` phải + trigger `MdOutlineSettings`; "Cài đặt nhóm", "Tạo lời mời" (`CreateInviteLinkAction`), "Xóa nhóm" (`AlertDialog` 2 bước), "Chuyển quyền sở hữu". |
| `_components/tree-conflict-dialog.tsx` | 130 | `Dialog` "Dữ liệu đã thay đổi", mô tả `(thế hệ X → Y)`, list ops `labelOp`, footer "Giờ tôi sửa tiếp" / "Tải lại cây". |
| `_components/member-search-dialog.tsx` | 137 | `Dialog` "Tìm người trên cây", `Input` debounce 250ms → `searchMembersAction`; list nút text thuần, badge "Chưa rõ" cho UNKNOWN; lọc khi `!showHidden`. Không có avatar/năm sinh/`Kết quả · n`. |
| `_components/forms/relationship-form.tsx` | 400 | `// @ts-nocheck`. `Dialog` "Tạo/Cập nhật mối quan hệ": 2 `MemberSelect` + `Select` type **chỉ PARENT/SPOUSE** ("Cha/Mẹ"/"Vợ/Chồng"); **không có trường ghi chú**; validate hệ tộc (PATRIARCHAL/MATRIARCHAL), chống trùng cặp, tự tính generation (PARENT +1, SPOUSE đồng bộ subtree) → `setDraft`. |
| `_components/sidebar/sidebar-group-client.tsx` | 176 | `Sidebar collapsible="icon"`: header dropdown "Xin chào" + logo (→ "/", "/tutorials"); `SidebarGroupLabel` "Danh sách"; list nhóm từ `getAllGroupAction` (avatar màu theo charCode, dot đỏ `hasEventToday`, active theo `groupId`), "(Trống)" khi rỗng, `NewGroupForm`. **Không có 3 nhóm nav của wireframe**; không có `wf-group-switch` info; `SidebarFooter` rỗng. |
| `_components/sidebar/sidebar-group-server.tsx` | 13 | `getAllGroupAction()` → render-prop. |
| `_components/member-form-sheet.tsx` | 511 | `Sheet` phải: form thêm/sửa thành viên (tên, giới tính, ngày sinh/mất, tiểu sử, cha/mẹ, media…) — dùng cho "Thêm thành viên"/sửa, **không phải** panel đọc thông tin như `sheet-node`. |

Primitives sẵn có: `sidebar`, `sheet`, `drawer`, `dialog`, `alert-dialog`, `dropdown-menu`, `select`, `field`, `empty`/`empty-state`, `badge`, `avatar`, `skeleton`, `card`, `tabs`, `tooltip`. `AppShell` trong `components/ui/sidebar.tsx` chỉ là wrapper `SidebarProvider`. Không có component topbar/breadcrumb.

## 3. Bảng lệch

| # | Khu vực | Wireframe | Code hiện tại | Việc cần làm | Ước lượng |
|---|---|---|---|---|---|
| 1 | Shell topbar | topbar: brand + breadcrumb + global search + theme + bell + avatar | không có (layout chỉ sidebar + inset) | Tạo `app-topbar.tsx` dùng `SidebarTrigger`, breadcrumb shadcn, slot phải; mount trong `layout.tsx` | M |
| 2 | Sidebar nav | 3 nhóm nav + `wf-group-switch` + nav-count + footer | danh sách nhóm phẳng "Danh sách" | Restructure `sidebar-group-client.tsx`: group-switch card trên cùng, 3 `SidebarGroup` theo route, `SidebarMenuBadge`, footer | M |
| 3 | Page head | eyebrow + h1 "Cây gia phả" + "Chia sẻ"/"Thêm thành viên" | không có | Thêm `page-head` trong `group-content.tsx` (hoặc component riêng) | S |
| 4 | Stat grid | 4 stat (thành viên/thế hệ/album/sự kiện tháng) | không có | Tạo `tree-stats.tsx`; nguồn dữ liệu xem §6 | M |
| 5 | Toolbar | tĩnh trong card, 6 nút có icon + perm | nổi, kéo được, dropdown 1 nút | Thay `PanelEditor` bằng toolbar tĩnh (Shadcn `Button` ghost sm + `Separator`), bỏ framer-motion | M |
| 6 | Node card | 156px, viền trái 3px theo giới tính, avatar sm, tên, meta "năm · đời/vai trò", flag badge, ring selected | width auto, viền 2px xanh/hồng, không năm/đời/vai trò/flag, handle 20px lộ | Viết lại `family-member-node.tsx` theo kích thước cố định `w-[9.75rem] min-h-16`; handle ẩn (`opacity-0` + hiện khi hover) | M |
| 7 | Node click | mở sheet thông tin (vai trò, quan hệ, Sửa, Xoá) | `onNodeDoubleClick` no-op | Thêm `member-info-sheet.tsx` + `onNodeClick`/`onNodeDoubleClick`; xoá = soft-delete qua dirty set | M |
| 8 | Edge | path vuông góc, hit 16px, spouse dashed, hover primary, `aria-label` | `smoothstep`, không label/hover style | `type: "step"` (hoặc custom edge), `style` theo kind; click giữ nguyên handler | S |
| 9 | Zoom | 3 nút dọc tuỳ biến | `<Controls/>` mặc định (4 nút + fit) | `showInteractive={false}` hoặc custom `Panel` 3 nút gọi `zoomIn/zoomOut/fitView` | S |
| 10 | Legend | góc dưới-phải, 5 mục | không có | Tạo `tree-legend.tsx` (badge swatch + icon) | S |
| 11 | Right panel | card "Hôm nay" + card "Thông tin gia đình" | cột nút nổi (search, "Hiện lớp ẩn", 2 drawer) | Thay bằng `tree-side-panel.tsx`; chuyển toggle "Hiện lớp ẩn" vào toolbar/dropdown phụ | M |
| 12 | Unsaved bar | sticky "N thay đổi chưa lưu" + Huỷ + Lưu cho cả nhóm | chỉ disable item "Lưu" trong dropdown | Tạo `unsaved-bar.tsx`, đếm từ `selectDirty`/`buildOperations`, "Huỷ" = reset draft về origin | M |
| 13 | Search dialog | avatar + tên + badge năm, "Kết quả · n" | list text, không đếm, không năm | Bổ sung header đếm + avatar + badge; giữ `aria-label` input | S |
| 14 | Relationship dialog | "Sửa quan hệ" + loại + ghi chú | "Tạo/Cập nhật mối quan hệ" + 2 select member + type 2 giá trị | Đổi title theo `currentData`; thêm field ghi chú (**chưa có data**, §6); thêm option loại | S (UI) |
| 15 | Empty state | `.empty` cho cây trống / tìm không thấy / lỗi tải | canvas trắng khi 0 node; wrapper chỉ in "Lỗi: …" | Dùng `Empty` khi `nodes.length===0`; wrapper dùng empty-style error + retry | S |
| 16 | Mobile | sidebar off-canvas + scrim, bottom nav 5 mục, tree-side ẩn, toolbar wrap | `Sidebar` shadcn đã off-canvas; không bottom nav; toolbar nổi | Thêm `bottom-nav.tsx` (ẩn ≥640px), ẩn right panel <900px, toolbar `flex-wrap` | M |
| 17 | Layout chiều cao | canvas trong card có padding, page scroll | `h-[calc(100vh-3.5rem)]` cứng trừ topbar 3.5rem (không tồn tại) | Tính lại theo topbar thật (hoặc `min-h` + `overflow-y-auto`) | S |
| 18 | Dead code | — | `flow-canvas.tsx` không dùng | Xoá hoặc dùng lại (khuyến nghị tách canvas dùng chung) | S |

## 4. File cần tạo/sửa (đề xuất)

| Path | Loại | Trách nhiệm |
|---|---|---|
| `src/components/shared/app-topbar.tsx` | tạo | Topbar: `SidebarTrigger`, breadcrumb, search slot, theme toggle, bell, avatar menu |
| `src/components/shared/bottom-nav.tsx` | tạo | Bottom nav 5 mục mobile, active theo pathname |
| `src/app/group/_components/sidebar/sidebar-group-client.tsx` | sửa | Group-switch card + 3 nhóm nav (Gia phả/Kho lưu trữ/Quản trị) + footer; giữ list nhóm hiện có trong group-switch dropdown |
| `src/app/group/_components/tree/tree-page.tsx` | tạo | Layout màn chính: page-head + stats + canvas card + unsaved bar |
| `src/app/group/_components/tree/tree-stats.tsx` | tạo | 4 stat card (props `members`, `generations`, `albums`, `eventsThisMonth`) |
| `src/app/group/_components/tree/tree-toolbar.tsx` | tạo (thay `menu-editor/panel-editor.tsx`) | Toolbar tĩnh: Tìm người/Thêm/Quan hệ/Sắp xếp/Lưới/Lưu, ẩn theo role. Giữ export `PanelEditor` tạm để không vỡ test, hoặc cập nhật test cùng task |
| `src/app/group/_components/tree/tree-legend.tsx` | tạo | Legend 5 mục |
| `src/app/group/_components/tree/tree-side-panel.tsx` | tạo | Card "Hôm nay" (sự kiện) + card "Thông tin gia đình" + 2 trigger drawer |
| `src/app/group/_components/tree/unsaved-bar.tsx` | tạo | Badge số thay đổi + Huỷ + Lưu |
| `src/app/group/_components/react-flow/family-member-node.tsx` | sửa | Node card theo wireframe (size cố định, meta, flag, handle ẩn) |
| `src/app/group/_components/react-flow/family-tree-canvas.tsx` | tạo/sửa | Tách canvas dùng chung từ `group-content.tsx` + `flow-canvas.tsx`; custom zoom panel, edge style |
| `src/app/group/_components/member-info-sheet.tsx` | tạo | Sheet đọc thông tin node (vai trò, quan hệ) + Sửa/Xoá |
| `src/app/group/_components/tree-conflict-dialog.tsx` | sửa (nhẹ) | Thêm icon Alert vào header, giữ nguyên copy/test |
| `src/app/group/_components/member-search-dialog.tsx` | sửa | Header "Kết quả · n", avatar + badge năm |
| `src/app/group/_components/forms/relationship-form.tsx` | sửa | Title theo context, ghi chú, option loại quan hệ (phần data chờ §6) |
| `src/app/group/_components/group-content.tsx` | sửa | Bỏ vùng nút nổi, nối `onNodeClick`, dùng component tree/*; có thể giảm còn "container + state" |
| `src/app/group/layout.tsx` | sửa | Mount topbar + bottom nav; bỏ comment cũ |
| `src/app/group/_components/group-content-wrapper.tsx` | sửa | Empty/error state dùng `Empty` + retry |

## 5. Test hiện có

| Path | Assert (dễ vỡ) |
|---|---|
| `_components/group-runtime.test.tsx` (246) | `getByText("An"/"Chi")` trong canvas; `getByText("Hiện lớp ẩn")` (đang dựa vào nút trong cột nổi → **sẽ vỡ** nếu bỏ nút); toggle UNKNOWN hiển thị "Binh"; `getAllByRole("button")[0]` là trigger `PanelEditor` rồi `pointerDown`+`click` để mở dropdown; sau đó `findByText("Thêm thành viên")`; `getAllByRole("button")[0]` tương tự cho `renderPanel`; assert "Lưu" / "Sắp xếp sơ đồ" / "Hành động" có/không theo role; `getByRole("button",{name:"Tìm người trên cây"})`. **Toolbar tĩnh bỏ dropdown ⇒ phải viết lại 4 test PanelEditor + test search + toggle ẩn.** |
| `_components/tree-affordance.test.tsx` (36) | `getAllByRole("button")[0]` → dropdown → `findByText("Lưu")` + "Sắp xếp sơ đồ". Phụ thuộc cấu trúc dropdown; nếu toolbar tĩnh thì chỉ cần `getByRole("button",{name:/Lưu/})`. |
| `_components/family-drawers.test.tsx` (175) | `getAllByRole("button")[0]` để mở drawer (**index-based** → vỡ nếu panel đổi thứ tự nút); `getByRole("combobox")`, "Chuyển quyền sở hữu", "Thành viên nhóm", "(Chủ sở hữu)", "Cài đặt nhóm", không có "Rời khỏi nhóm"; `updateMemberRoleAction("g1","mem_editor","VIEWER")`. |
| `_components/tree-conflict-dialog.test.tsx` (125) | "Dữ liệu đã thay đổi"; regex `Ai đó vừa lưu \(thế hệ 12 → 14\)`; button "Tải lại cây" → `getFamilyTreeAction("g1")`, status `clean`, dirty.created rỗng, conflict null; label "Thêm người: X"/"Cập nhật: Y"; không có link chứa `/group/activity`. |
| `_components/react-flow/family-member-node.test.tsx` (36) | `getByRole("img")` khi có `mediaId`; `queryByRole("img")` null + `getByText("B")` khi không có. **Restyle phải giữ `<img alt>` và chữ cái cuối trong text node.** |
| `_components/member-search-dialog.test.tsx` (113) | `getByRole("textbox",{name:/Tìm người trên cây/i})` (aria-label input — **không đổi**); debounce 250ms; `onSelect("m1")` + `onOpenChange(false)`; lọc UNKNOWN. |
| `app/group/tab-routes.test.tsx` (96) | Chỉ chạm `media/events/trash/activity` page + redirect; **không chạm** `group/page.tsx` → an toàn nếu không đổi redirect. |
| `_components/member-form-sheet.test.tsx` (203) | Form thêm/sửa + pin self; vỡ nếu đổi field name/label. |
| `_components/trash/… test`, `events/`, `media/`, `activity/` | Ngoài phạm vi module nhưng dùng chung `Empty`/`Badge` — đổi primitive phải chạy lại. |

Cảnh báo chung: nhiều test chọn trigger bằng `getAllByRole("button")[0]`. Khi thêm nút vào page-head/topbar, thứ tự DOM đổi → gãy hàng loạt. Nên sửa test sang `getByRole("button", { name: … })` trong cùng task.

## 6. GAP (thiếu BE/data)

1. **`generation` không được persist** — `derive.ts:buildOperations` xoá `generation` trước khi gửi BE; "Đời N" trong node meta/stat "Thế hệ" chỉ tính client bằng `computeGenerations(relationships)`. Không có field BE ⇒ nếu cần hiển thị ổn định sau reload phải chờ BE (chưa xác nhận BE có cột generation).
2. **Nhãn quan hệ cho member** ("Con của An & Hoa", "Mẹ của An, Bình") — suy được từ `relationships` phía client, nhưng hiện không có selector sẵn; cần hàm `describeRelations(memberId, rels)` (không cần BE).
3. **Vai trò của thành viên trong cây** ("Chủ nhóm") — `groupMembers[].pinnedMemberId` là liên kết user ↔ node duy nhất; không có `role` trên `ITreeMember`. Cần map `pinnedMemberId` → node để gắn badge "Chủ nhóm". Nhiều user chưa pin ⇒ đa số node không có (chưa xác nhận BE trả `pinnedMemberId` cho mọi membership — DTO FE có).
4. **Ghi chú quan hệ** (`data-note="Kết hôn 2000"`) — `ITreeRelationship` chỉ có `id/fromId/toId/kind`, DTO `IRelationshipDto` chỉ `localId/fromMemberId/toMemberId/type`. Không có `note` ⇒ field ghi chú trong dialog sửa quan hệ **không lưu được**. Cần BE.
5. **Loại quan hệ mở rộng** ("Anh chị em", "Nhận nuôi", "Khác") — BE enum chỉ PARENT/SPOUSE (+alias CHILD). Không thêm option nếu chưa có enum mới.
6. **Đếm album ảnh** — `IResponseGroupFamilyDetailDto` không có số album; `ITreeData.media?: {id,url}[]` (chưa xác nhận API trả) — không có albums module/route cho group (`app/group/media` là placeholder). Stat "Album ảnh" hiện không có nguồn.
7. **Đếm sự kiện tháng này** — dùng được `getEventsByGroupAction({ groupId, from, to, limit })` (`IQueryEventsDto` có `from`/`to`) rồi đếm client; không có endpoint count riêng, phải tự phân trang nếu > limit (mặc định chưa xác nhận).
8. **Panel "Hôm nay" (sinh nhật / giỗ)** — `EventType` có `BIRTHDAY` / `DEATH_ANNIVERSARY` / `WEDDING` nên lấy được qua `getEventsByGroupAction` lọc ngày hôm nay; dòng "Trần Thị Lan · 74 tuổi" cần `dateOfBirth` (có trên `ITreeMember` nhưng nhiều member thiếu), nên tính client và ẩn tuổi khi thiếu ngày.
9. **Thông báo (bell + notif dot)** — không có module/endpoint notification trong FE. Chỉ dựng UI tĩnh, chưa nối data.
10. **Global search topbar** ("Tìm thành viên, album, sự kiện…") — không có endpoint search đa tài nguyên; `searchMembersAction` chỉ search member của 1 group. Cần BE hoặc chỉ search member.
11. **Chia sẻ (`share.manage`) / "Tuỳ chọn gia đình"** — không có route share, không có endpoint (đã ghi ở `docs/plans/00-overview.md`). Ẩn nút hoặc disable + gap log.
12. **Presence/optimistic lock cho "Lưu cho cả nhóm"** — đã có `generation` + `TreeConflictDialog`; nhưng "3 thay đổi chưa lưu" cần nguồn đếm chuẩn: `buildOperations(origin, dirty).length` (có sẵn) — hiển thị được, chỉ cần chốt định nghĩa "1 thay đổi".
13. **`hasEventToday`** chỉ có trên `IResponseGroupFamiliesDto` (list nhóm), không có trên group detail ⇒ sidebar group-switch muốn dot sự kiện phải dùng list group hoặc bổ sung BE (chưa xác nhận).
14. **Node avatar thật** — `FamilyMemberNode` đang đọc `mockDb.media` + fallback `https://media.mock/...`; `ITreeMember.avatarUrl` có sẵn nhưng không dùng. Không phải gap BE, là bug FE cần sửa khi restyle node.
