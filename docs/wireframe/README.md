# Bộ wireframe mới — Gia phả (đề xuất UX/UI)

Bộ giao diện **mới**, thay cho `wireframes/` ở gốc repo. 16 màn hình HTML tĩnh +
1 trang danh mục, mở trực tiếp bằng `file://` — không build, không server, không
mạng ngoài.

```
mở: docs/wireframe/index.html
```

## Khác bộ cũ

| | `wireframes/` (cũ) | `docs/wireframe/` (mới) |
|---|---|---|
| Token | Tự override màu (`#3e6b2f`, `#54360b`…) | Bộ **4 mã màu mới** (`#1a991a`, `#7a9972`, `#f5fbf2`, `#f6edd9`), token còn lại suy bằng `color-mix()`, đủ Light + Dark |
| Điều hướng | Sidebar phẳng, header 48px | Topbar có breadcrumb + tìm kiếm toàn cục + đổi theme; sidebar chia 3 nhóm, có đếm, thu gọn được |
| Mobile | Bottom nav 4 mục, sidebar thành icon rail | Sidebar thành drawer có scrim, bottom nav 5 mục |
| Phản hồi | Banner/toast rời rạc | Thêm empty state, skeleton, dialog xác nhận 2 bước, thanh "chưa lưu" |
| Form | Field cơ bản | Field group, helper text, lỗi inline, đồng bộ tên nhóm → tên cây, thước đo mật khẩu |
| Ảnh | Khối màu phẳng | Placeholder suy từ token bằng `color-mix`, album dạng collage, dropzone |
| Cây | Node 150px | Node-card có avatar/năm sinh/nhãn quan hệ, legend, thanh zoom, panel sự kiện |
| Quyền | Pill đổi vai trò | Giữ pill, `data-perm` ẩn nút theo 5 vai trò |

## Nền tảng UI

`assets/ui.css` mirror đúng component shadcn/ui **new-york** đang dùng trong app:

| Nhóm | Lớp wireframe | Nguồn trong app |
|---|---|---|
| Nút | `.btn[data-variant][data-size]` | `src/components/ui/button.tsx` |
| Thẻ | `.card` + `.card-header/-title/-description/-content/-footer` | `src/components/ui/card.tsx` |
| Ô nhập | `.field`, `.input`, `.select`, `.textarea`, `.switch` | `src/components/ui/{field,input,select,textarea,switch}.tsx` |
| Hộp thoại | `.dialog`, `.sheet`, `.overlay`, `.toast` | `src/components/ui/{dialog,sheet}.tsx`, `components/shared/toast.tsx` |
| Dữ liệu | `.table`, `.tabs`, `.badge`, `.banner`, `.skeleton` | `src/components/ui/{table,tabs,badge,alert,skeleton}.tsx` |
| Shell | `.wf-topbar`, `.wf-sidebar`, `.wf-main`, `.wf-bottomnav` | `src/app/group/layout.tsx` + `sidebar-group-client.tsx` |
| Sơ đồ | `.tree-canvas`, `.tree-node`, `.tree-toolbar` | `react-flow/family-member-node.tsx` |

**Chỉ 4 mã màu gốc.** `--brand-primary` `#1a991a`, `--brand-secondary` `#7a9972`,
`--brand-surface` `#f5fbf2`, `--brand-warm` `#f6edd9`. Avatar, viền node, nền ảnh
và toàn bộ token Light/Dark đều suy từ 4 mã này qua `color-mix()` (thêm
`black`/`white` để giữ tương phản). Riêng `--error-*` giữ sắc đỏ cảnh báo. Bộ cũ
từng định nghĩa `--avatar-color-1..6` vì `globals.css` thiếu — bản mới không làm
vậy, đó vẫn là phát hiện về app cần xử lý ở code thật.

Font ưu tiên `Be Vietnam Pro` (giống `--font-sans` của app), fallback về system
font khi mở offline — không tải Google Fonts.

Icon là SVG `<symbol>` nhúng trong `assets/ui.js` (`WF.ICONS`), gọi bằng
`<svg class="ico"><use href="#i-tree"></use></svg>`. Không phụ thuộc icon font hay
CDN.

## Cấu trúc

```
docs/wireframe/
  index.html              danh mục + điểm cải thiện + bảng token
  landing-component.html   thư viện component dùng chung, mọi trạng thái tĩnh
  README.md               file này
  assets/
    ui.css                design system (token + component + tiện ích)
    ui.js                 WF.* — sprite, shell, phân quyền, tab, dialog, toast
  landing.html            trang chủ
  auth-login.html         đăng nhập
  auth-register.html      đăng ký
  auth-forgot.html        quên mật khẩu (3 trạng thái)
  invite-join.html        vào nhóm bằng link mời
  invite-expired.html     link mời hết hạn / không tồn tại
  invite-create.html      tạo cây gia phả
  group-tree.html         cây gia phả (màn chính)
  member-form.html        thêm / sửa thành viên (Sheet)
  activity.html           lịch sử thay đổi
  trash.html              thùng rác ảnh
  albums.html             ảnh & album
  events.html             sự kiện
  share.html              quản lý link chia sẻ + link mời
  share-view.html         xem cây qua link (khách, chỉ đọc)
  profile.html            hồ sơ, nhóm, bảo mật, xoá tài khoản
```

## Quy ước

- **Mọi chữ hiện ra với người dùng bằng tiếng Việt**; code, class, tên file tiếng Anh.
- Mỗi màn hình một file. Trạng thái phụ của cùng một luồng (vd. 3 bước quên mật
  khẩu) gom bằng `data-tabs` trong một file.
- Không có ghi chú dev nổi trên giao diện. Quyết định sản phẩm nằm ở đây và ở
  `index.html`, không nhét callout vào màn hình.
- Nút không gửi dữ liệu (bản tĩnh). `form[data-wireframe-form]` chặn submit, điều
  hướng qua `data-goto` hoặc hiện toast trung thực.
- `?role=owner|editor|viewer|guest|anon` đặt sẵn vai trò; pill góc dưới phải đổi
  tay được, lưu ở `localStorage` khoá `wf:role`. Theme lưu ở `wf:theme`.
- `group-tree.html`: bấm node mở sheet thông tin (tên, vai trò, quan hệ, Sửa/Xoá);
  bấm đường quan hệ mở form sửa (loại quan hệ, ghi chú, Lưu/Huỷ). Mỗi đường có
  vùng bấm trong suốt rộng 16px (`edge-hit`), focus được bằng Tab và mở bằng
  Enter/Space. Vai trò không có `tree.edit` / `member.edit` chỉ xem, không sửa.

## Gợi ý khi áp vào app thật

Các bề mặt `landing-*`, `wf-topbar`, `tree-node`, `stat-grid`, `guide-step` là **đề
xuất mới** — chưa tồn tại trong `project/frontend`. Nếu duyệt, dựng lại bằng
Tailwind v4 + shadcn, không copy nguyên CSS này. Phần còn lại mirror component có
sẵn, nên chỉ cần đổi markup.
