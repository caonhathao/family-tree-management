# Group Tree — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Restyle màn chính nhóm: topbar breadcrumb, sidebar 3 nhóm, canvas cây, node-card, toolbar zoom, legend, sheet thông tin thành viên, form sửa quan hệ, panel sự kiện, empty state — theo `docs/wireframe/group-tree.html`.

**Architecture:** Visual-first trên react-flow. Giữ `FlowCanvas`, `FamilyMemberNode`, `GroupContent`, sidebar server/client. Chỉ đổi markup/style/token; không đổi data flow (applyChanges, conflict dialog).

**Tech Stack:** Next.js 16, Tailwind v4, shadcn, react-flow, zustand (nếu có).

**Spec:** `docs/plans/00-overview.md` + `docs/wireframe/group-tree.html`, `landing-component.html` (tree-node/legend/toolbar).

## Global Constraints

Áp dụng từ `00-overview.md`. Thêm:
- Không đổi react-flow node data contract (`FamilyMemberNode` props).
- Vùng bấm edge (`edge-hit` 16px) phải giữ focusable + Enter/Space để mở form sửa quan hệ (accessibility test).
- Phân quyền `data-perm` 5 vai trò phải còn hoạt động sau restyle.

## Review Focus

- `tree-affordance.test.tsx`, `tree-conflict-dialog.test.tsx`, `family-drawers.test.tsx`, `group-runtime.test.tsx`, `tab-routes.test.tsx` sẽ vỡ nếu đổi selector/role → kiểm tra từng test trước khi sửa.
- Node size thay đổi ảnh hưởng layout react-flow → cần test zoom/pan.
- Mobile: canvas touch, toolbar collapsible, bottom nav 5 mục.

## Tasks

### Task 1: Topbar nhóm

**Files:**
- Modify: `src/app/group/layout.tsx`, `src/app/group/_components/sidebar/sidebar-group-client.tsx` (hoặc topbar component — verify path)

- [ ] **Step 1:** `grep -rn "wf-topbar\|breadcrumb" src/app/group` để tìm component topbar thật.
- [ ] **Step 2:** Đọc wireframe topbar: breadcrumb (Nhóm / Tên nhóm), tìm kiếm toàn cục, đổi theme, avatar menu.
- [ ] **Step 3:** Restyle topbar: height, padding, border-b, search input với icon, theme toggle.
- [ ] **Step 4:** Run typecheck → PASS. Commit `feat(group): restyle group topbar`.

### Task 2: Sidebar 3 nhóm

**Files:**
- Modify: `src/app/group/_components/sidebar/sidebar-group-client.tsx`, `sidebar-group-server.tsx`

- [ ] **Step 1:** Đọc wireframe sidebar: 3 nhóm (Cây gia phả / Media / Cài đặt) với icon + count + collapse.
- [ ] **Step 2:** Restyle: section header, item active state, badge count, collapsible group, mobile drawer + scrim.
- [ ] **Step 3:** Run `group-runtime.test.tsx` → PASS. Commit `feat(group): restyle sidebar 3 groups`.

### Task 3: Canvas + toolbar zoom + legend

**Files:**
- Modify: `src/app/group/_components/react-flow/flow-canvas.tsx`
- Modify: `src/app/group/_components/group-content.tsx`

- [ ] **Step 1:** Đọc wireframe: `.tree-canvas`, `.tree-toolbar` (zoom in/out/fit, minimap toggle), legend (node types + relation colors).
- [ ] **Step 2:** Restyle toolbar: floating bottom-center, icon buttons size sm, tooltip.
- [ ] **Step 3:** Thêm legend panel (collapsible) góc dưới phải, token màu.
- [ ] **Step 4:** Run typecheck → PASS. Commit `feat(group): restyle tree canvas toolbar and legend`.

### Task 4: Node card

**Files:**
- Modify: `src/app/group/_components/react-flow/family-member-node.tsx`
- Test: `src/app/group/_components/react-flow/family-member-node.test.tsx`

- [ ] **Step 1:** Đọc wireframe node-card: avatar, tên, năm sinh, nhãn quan hệ, status badge.
- [ ] **Step 2:** Cập nhật test asserting class/role không vỡ (chỉ đổi visual).
- [ ] **Step 3:** Restyle node: rounded-xl, border token, avatar size, typography scale, hover/focus ring.
- [ ] **Step 4:** Run test → PASS. Commit `feat(group): restyle family member node card`.

### Task 5: Sheet thông tin thành viên

**Files:**
- Modify: `src/app/group/_components/family-info-drawer.tsx`

- [ ] **Step 1:** Đọc wireframe: node click → sheet với tên, vai trò, quan hệ, nút Sửa/Xoá, panel sự kiện.
- [ ] **Step 2:** Restyle sheet header/body/footer, avatar, badge vai trò, divider, action buttons.
- [ ] **Step 3:** Thêm panel "Sự kiện liên quan" (list compact) nếu dữ liệu có.
- [ ] **Step 4:** Run `family-drawers.test.tsx` → PASS. Commit `feat(group): restyle member info sheet`.

### Task 6: Form sửa quan hệ (edge click)

**Files:**
- Modify: `src/app/group/_components/forms/relationship-form.tsx`
- Test: `src/app/group/_components/tree-affordance.test.tsx`

- [ ] **Step 1:** Đọc wireframe: bấm đường quan hệ → form sửa loại quan hệ, ghi chú, Lưu/Huỷ. `edge-hit` 16px focusable.
- [ ] **Step 2:** Restyle form: field group, select loại quan hệ, textarea ghi chú, footer buttons.
- [ ] **Step 3:** Giữ `edge-hit` + keyboard handler (Enter/Space). Run test → PASS.
- [ ] **Step 4:** Commit `feat(group): restyle relationship form`.

### Task 7: Conflict dialog + member search dialog

**Files:**
- Modify: `src/app/group/_components/tree-conflict-dialog.tsx`, `member-search-dialog.tsx`

- [ ] **Step 1:** Restyle dialog theo wireframe confirm 2 bước (title, description, danger button).
- [ ] **Step 2:** Run tests → PASS. Commit `feat(group): restyle conflict and search dialogs`.

### Task 8: Empty state + mobile bottom nav

**Files:**
- Modify: `src/app/group/_components/group-content.tsx`, `src/components/ui/empty.tsx`

- [ ] **Step 1:** Thêm empty state khi nhóm chưa có thành viên: icon, headline, CTA "Thêm thành viên".
- [ ] **Step 2:** Mobile bottom nav 5 mục (chỉ hiện < md) theo wireframe.
- [ ] **Step 3:** Run typecheck + test → PASS. Commit `feat(group): add empty state and mobile bottom nav`.

### Task 9: Gate & handoff

- [ ] **Step 1:** Gate prettier → lint → typecheck → test.
- [ ] **Step 2:** Cập nhật handoff + tick overview + gap log. Commit `docs(handoff): mark group-tree module done`.

## Interfaces

- Consumes: `FlowCanvas` props, `FamilyMemberNode` data, `GroupContent` props — không đổi signature.
- Produces: không có component mới (chỉ restyle).

## Acceptance

- Màn group-tree khớp wireframe về topbar/sidebar/canvas/node/sheet.
- `tree-affordance`, `family-drawers`, `tree-conflict-dialog`, `group-runtime`, `tab-routes` test pass.
- Phân quyền 5 vai trò vẫn đúng.
- Gate xanh.
