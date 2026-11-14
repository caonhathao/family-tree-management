# FE Plan 2 — Core Tree (s07–s08 + đường ghi batch) — Design

> Ngày: 2026-11-14 · Branch: `refactor/optimize` (tiếp nối Plan 1 @ `0828967`)
> Nguồn: `docs/planing-refactor-fe/` (04 stage 2+3, 05 F1–F7), `docs/plans/2026-11-14-frontend-mock-first-implementation.md` (Giai đoạn 4), `wireframes/s07,s08`, `docs/planing-refactor-be/07-ghi-chu-fe-plan2.md`.
> Quyết định phương án: **B — core tree thuần, mock-first, không chờ backend.** Stage 1 xóa vỏ SaaS toàn repo tách sang Plan 1.5 riêng; `API_PREFIX` không đổi trong plan này.

## Intent & why

Màn cây gia phả là trái của sản phẩm và là chỗ hỏng nặng nhất hiện tại: lưu = gửi cả cây (`sync-data`), vai trò đọc từ `isLeader`/header, bố cục sống hai tầng (`ff:layout:*` localStorage), nút *Đổi vai trò* bấm không xảy ra gì. Plan 2 dựng lại đường đọc–ghi–vai trò theo hợp đồng batch-first (D6) trên nền mock, để real-mode chỉ còn chờ backend làm `/changes` (đã chốt, chưa code — xem `be/07`).

## Goals

- Đường ghi batch dirty-set: 1 lần *Lưu* = 1 request nhỏ, `baseGeneration` + 409 `STALE_GENERATION` → hộp thoại xung đột (không retry, không ghi đè im lặng).
- F1 sạch: `localId`/`clientRef` không lẫn vào payload; id thật + `idMap` sau create.
- Bố cục 1 tầng: kéo tay = session-only (`useState` trong provider), *Lưu* luôn kèm `LAYOUT_SAVE`, *Sắp xếp* gửi `positions: []`, vẽ lại từ tree response. Xóa sạch `ff:layout:*`.
- Vai trò từ response (`group.role` của người gọi): UI không còn `isLeader`/`x-user-role`/`USER_ROLE`; VIEWER không thấy *Lưu*/*Sắp xếp*, không kéo node; EDITOR↔VIEWER đổi được thật; dropdown chặn `OWNER`.
- Pin ảnh node = snapshot (`pinnedMemberId` + `photoId` lúc pin, Q14/D16); gán tay ảnh cho node (quyền `edit`) là endpoint khác.
- Chuyển quyền sở hữu: dialog 1 bước chọn người nhận, copy đúng (gửi còn EDITOR, không kick).
- Form thành viên s08 gộp thêm/sửa vào 1 màn, chỉ đụng dirty set; không có xóa người — thay bằng tag `UNKNOWN` + lớp ẩn (Q1 của user); *Rời khỏi nhóm* bị xóa (Q16).
- `/group` thiếu `groupId` → redirect hợp lệ (F7, trả nợ Plan 1), không in text lỗi.
- Mock + hợp đồng: `family.mock.ts` (đọc + `/changes` + 409 + search), `docs/contracts/family.md` pin shape cho backend audit.
- Test pin từng验收 line của stage 2+3 (04) mà mock kiểm được.

## Non-goals

- Xóa vỏ SaaS toàn repo (blog/admin/editorjs/marketing) → Plan 1.5, cơ khí độc lập.
- Tab phụ: lịch sử/thùng rác/album/sự kiện/import-export/share → Plan 3. Account/security → Plan 4. Swap backend + `/api/v1` → Plan 5.
- Không đụng RBAC admin thật trong `proxy.ts` (stage sau).
- Không đổi `API_PREFIX`.

## Anti-goals

- Ship trạng thái "UI nói dối": nút *Lưu* giả gọi API cũ, hoặc 409 modal chỉ để nhìn.
- Hai nơi lưu trạng thái pin/layout cùng lúc (bản nháp cũ localStorage — đã đảo ngược, xem 04 §Ghi chú 5).
- Fallback "tạo cây riêng" khi token invite lỗi ở bất kỳ màn mới nào.

## Constraints (Global)

- F1–F7 (`fe/05`); tiếng Việt mọi copy; không nút giả; prettier double-quote frontend; gate `prettier→lint→typecheck→test→build` trong `project/frontend`; mock sau lưng flag `FEATURE_WIREFRAME_MOCKS=1`; URL tập trung `api-client.lib.ts` (F3); `docs/contracts/*` cập nhật mỗi feature.
- Test pattern Plan 1: vitest + RTL, `vi.mock` server actions; mock registry qua seam `http.client`.

## Kiến trúc & file structure

**Store (viết lại, thay `draft/origin` hiện tại):**
- `src/store/family/familySlice.ts` — state `{ status: 'idle'|'dirty'|'saving'|'conflict', origin: ITreeData, dirty: DirtySet, conflict: { currentGeneration } | null }`. `origin` = tree đã lưu (id thật), mọi edit ghi qua reducer vào `dirty`. Action: `treeLoaded`, `memberUpserted/Deleted`, `relationshipUpserted/Deleted`, `saveStarted/Completed/Conflict`, `conflictDismissed`.
- `src/store/family/familySelectors.ts` — `selectBuildTree` = `materializeRelationships(origin+dirty) + computeGenerations` → nodes/edges để vẽ (pure, memoized).
- `src/lib/family/derive.ts` — `computeGenerations(members, rels)` (BFS, cycle→0), `materializeRelationships` (chỉ để vẽ, output không bao giờ thành payload), `buildOperations(origin, dirty, baseGeneration)` → mảng operation đúng contract (`clientRef` cho create, `idMap` áp vào store sau save).
- Xóa: `saveFamilyDraft`, `SyncFamilyAction`, `SyncFamilyDtoSchema`, `deleteFamily` thunk, `lodash.isequal` deep-equal mỗi render/lưu (§11 fe/02 — ghi là perf fix trong PR), `readLocalLayout`/`ff:layout:*`.

**Server actions & mocks:**
- `src/modules/family/family.actions.ts` còn 2 hàm: `getFamilyTreeAction(groupId)` (gộp 2 GET group-family + family thành 1 tree read cho page), `applyChangesAction(groupId, operations, baseGeneration)` (server action, `apiRequest`; lỗi trả `ServiceError` — `data.currentGeneration` đã có plumbing từ Plan 1).
- `api-client.lib.ts`: `family.getTree`, `family.applyChanges` (`POST ${API_PREFIX}/family/:groupId/changes`).
- `src/mocks/wireframe/family.mock.ts` + seed tree trong `db.ts` (5–7 member 2 thế hệ, `grp_demo` + 1 tree trống cho owner mới); generation counter; `LAYOUT_SAVE` tự sắp khi `positions: []`; 409 khi `baseGeneration !== gen`; endpoint search members scoped group; pin/gán ảnh handler. `docs/contracts/family.md` = bảng request/response + 验收 lines trỏ thẳng `be/07`.

**UI (s07 → `src/app/group/`):**
- `group/page.tsx` — server: resolve groupId (hết groupId → redirect: chưa login `/auth?callbackUrl`, đã login không có cây → `/invite`, có cây → dùng `group.role` render). `GroupContent` bọc provider mới.
- Sidebar app 4 mục thật (Cây/Ảnh/Sự kiện/Lịch sử + Thùng rác theo wireframe; tab chưa tồn tại → chưa lắp menu, F6) — component `ShellSidebarLayout` tạm trong plan này cho vùng `/group`, không đụng layout công cộng khác (deferred Plan 1.5).
- `tree-provider.tsx`: giữ `positions` session-only `useState` + `setNodesDraggable` theo role (VIEWER: kéo tắt, pan/zoom mở).
- `group-content.tsx`: `getLayoutedElements` → tách sang `derive.ts` (3.0), component chỉ render selector output.
- Nút: *Lưu* (dirty set + LAYOUT_SAVE luôn kèm), *Sắp xếp* (`positions: []`), xóa *Lưu bố cục*/*Chỉnh sửa lại*. `panel-editor.tsx`: sửa bug `useRouter()` trong catch (§14), **gỡ hẳn** *Tạo sơ đồ*/*Xóa toàn bộ* (Q2 của user — không còn action nào cho 2 việc đó).
- Conflict modal `tree-conflict-dialog.tsx`: hiển thị "dữ liệu đổi (gen X→Y), xem thay đổi gì / tải lại cây" — dùng `ActivityLog` mock (Plan 3 dựng màn đầy đủ; modal chỉ link + reload, không diff-merge phức tạp).
- Member form s08 `member-form-sheet.tsx`: 1 sheet thêm/sửa (họ tên, giới tính, ngày sinh/mất, ghi chú, **Cha/Mẹ** → phát `MEMBER_CREATE` + `RELATION_CREATE` atomic, ảnh có sẵn); submit → reducer vào dirty; action với thành viên cũ: **"Đánh dấu không rõ" / "Bỏ đánh dấu"** (tag `status`), không có nút xóa.
- Role UI: `family-info-drawer`/`family-setting-drawer` đổi `isLeader` → `group.role === 'OWNER'` từ props tree-read; nối *Đổi vai trò* vào `UpdateGroupMemberRoleAction` (mock chặn OWNER/403); xóa nút *Rời khỏi nhóm* + `quitGroupAction` call (Q16/FE-B11, endpoint backend giữ — be D8); transfer-ownership sheet mới.
- Pin node: click node → "gắn ảnh của tôi vào node này" checkbox (copy Q14) gửi `pinnedMemberId` + snapshot `photoId`; đường gán tay cho EDITOR (mock `POST` endpoint khác).
- SEARCH popup s07 (tìm người → focus node): mock `GET /family/:groupId/members?q=`.

## Phép thử chính (trích 验收 04 stage 2+3, mock kiểm được)

1. Lưu cây 300 người 3 thay đổi → 1 request, payload không có `generation` thừa/`clientRef` trong `id`/quan hệ ngược.
2. Thêm 1 người → vẽ ngay, `idMap` áp id thật, không F5.
3. A lưu → B (mock session gen cũ) lưu → 409 modal hiện `currentGeneration`, không tự retry.
4. Kéo tay → F5 → mất, về bố cục server, không thông báo.
5. *Sắp xếp* → `positions: []` → server mock trả positions → vẽ lại đã sắp; gen +1; LAYOUT_SAVE log 1 dòng.
6. VIEWER: không nút Lưu/Sắp xếp, `nodesDraggable=false`; mock gọi tay `/changes` → 403.
7. Pin lúc avatar X → đổi avatar Y → mock tree vẫn X.
8. Đổi vai trò hoạt động thật; dropdown không `OWNER`.
9. Grep gates: `isLeader|ff:layout|localId` (payload) `syncFamily` → 0 trong `src/` (trừ fixtures test, ghi lý do).
10. `/group` không groupId → redirect đúng nhánh.

## Remaining for builder (plan tasks quyết)

Thứ tự task theo dependency 04: 3.0 (tách derive) trước; 3.1–3.3 trước 3.4; 3.8+3.9 là một đôi; không bật If-Match trước khi modal xong. Copy tiếng Việt chốt theo wireframe khi plan viết task. Số dòng reference trong docs là ảnh chụp cũ — task brief sẽ ghi path+tên symbol, không tin số dòng.

## Rulings (builder-check 2026-11-14 — tôi chốt, bạn có thể phản đối từng dòng)

1. **Tree-read có `positions[]`** — bắt buộc, nếu không nghiệm thu "F5 → về bố cục server" vô nghĩa. Đã vá vào `be/07` §1 + contract `family.md`.
2. **Form s08 có ô Cha/Mẹ** (wireframe đúng, tôi ghi thiếu): submit = `MEMBER_CREATE` + `RELATION_CREATE` (1 chiều) trong **một batch atomic** khi thành viên mới; sửa quan hệ = operation riêng qua form "Thêm quan hệ" (rewiring theo F1).
3. **Sidebar Plan 2**: chỉ lắp mục có trang thật — *Cây* + nhóm "Chung" (Thông tin cá nhân `/user/profile`, Bảo mật nếu Plan 4 chưa tới thì chưa lắp). Ảnh/Sự kiện/Lịch sử/Thùng rác chỉ xuất hiện khi Plan 3 dựng trang (F6). **Modal 409 không link sang trang chưa tồn tại**: chỉ "Tải lại cây" + nút "Xem thay đổi của bạn" mở rộng list operations dirty-set inline tại chỗ.
4. **Pin/gán ảnh là API gọi ngay, không qua dirty set** (VIEWER được pin nên không thể đi đường `MEMBER_UPDATE`): pin = `PATCH /group-family/:groupId/pin` body `{ pinnedMemberId, photoId }` (snapshot); gán tay (quyền `edit`) = `PATCH /family-member/:membershipOrId` — audit id nào, ghi contract; field `photoId` chọn "ảnh có sẵn" **trong form** thì vẫn thuộc dirty set (scalar). Bỏ "mock-upload" trong mô tả form — s08 chỉ có chọn ảnh có sẵn.
5. **Đổi vai trò**: `PATCH /group-member/:id` (theo `apiClient` hiện hữu — builder-check đưa `:id` vs `:groupId` mâu thuẫn; plan task sẽ xác minh symbol thật trong code, mock pin membership id, body `{ role }`, chặn `OWNER` → 400). Tree-read giữ `groupMembers[]` với `role`, **bỏ `isLeader`**.
6. **Plan 2 có quyền sửa hợp đồng invite**: gỡ `isLeader` khỏi `invite.mock.ts` + `IResponseJoinGroupDto` + cập nhật `docs/contracts/invite.md` (đã đánh dấu "sẽ bị gỡ (F5)" từ Plan 1) — gate grep `isLeader` = 0 không có ngoại lệ production code.
7. **Drawer sự kiện trên màn cây = Plan 3**: Plan 2 **tháo** `EventCalendar`/`FamilyEventsList` khỏi tree page (gọi `/events` thật không mock = vi phạm no-fake), ghi non-goal.

## Chờ bạn quyết (đưa ra cuối conversation, có đề xuất kèm)

- Ngữ nghĩa xóa thành viên (hard vs soft / cascade / dialog).
- Số phận nút *Tạo sơ đồ* / *Xóa toàn bộ* / form sửa thông tin cây.
- (đã trả lời ngầm: events → Plan 3, nếu bạn không phản đối).

## Quyết định của user (2026-11-14) — thay thế đề xuất cũ

**Q1 — Không còn "xóa thành viên". Thay bằng tag `UNKNOWN`:**
- Action *Xóa* trong form/click node đổi thành **"Đánh dấu không rõ"**: node **giữ nguyên vị trí + quan hệ**, chỉ **ẩn thông tin thật** — cây hiển thị placeholder "Chưa rõ" (mờ/nét đứt).
- Toolbar cây có toggle **"Hiện lớp ẩn"** (mắt): bật lên thì node đã tag hiện lại thông tin thật + badge "Chưa rõ".
- Click node đang tag → form hiện thông tin thật + nút **"Bỏ đánh dấu"**.
- Cài hợp đồng: field `status: "ACTIVE" | "UNKNOWN"` trên member, đi qua `MEMBER_UPDATE` bình thường trong `/changes` — **không operation mới, không cascade, không hard-delete**. Không phá cấu trúc cây khi bấm nhầm.
- Backend: lưu `status` trên `FamilyMember`; mỗi lần tag/bỏ tag bump `generation` + ghi `ActivityLog` (cần **1 ACTION_TYPE mới** — audit backend, ghi vào `be/07` §6). DB soft-delete (D12) vẫn giữ cho media; **thành viên không có đường xóa hẳn trong UI**.

**Q2 — *Tạo sơ đồ* và *Xóa toàn bộ* bị gỡ hẳn khỏi tính năng:**
- Xóa 2 nút khỏi `panel-editor.tsx`, xóa thunk `saveFamilyDraft`/`deleteFamily` + `SyncFamilyAction`/`DeleteFamilyAction` (family.actions còn đúng 2 hàm như trên). Không có endpoint nào cho 2 việc đó.
- *Tạo sơ đồ*: vô nghĩa — group luôn có cây rỗng từ lúc tạo (Plan 1).
- *Xóa toàn bộ*: không tồn tại trong sản phẩm mới.
