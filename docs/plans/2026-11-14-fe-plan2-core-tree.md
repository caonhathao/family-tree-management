# FE Plan 2 — Core Tree (s07–s08 + batch write path) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dựng lại màn cây gia phả (`/group`) và form thành viên (s08) trên nền store dirty-set + đường ghi batch `/changes` (mock-first), với vai trò lấy từ response, xung đột 409 có hộp thoại, và tag `UNKNOWN` thay cho xóa người.

**Architecture:** Mock-first như Plan 1: mọi API đi qua seam `apiRequest` → `src/mocks/wireframe/`. Store Redux mới (`origin` + `dirty` + `status` + `conflict`); pure functions trong `src/lib/family/derive.ts` làm mọi suy diễn (thế hệ, quan hệ 2 chiều để vẽ, operations từ diff). UI chỉ render từ selector; payload chỉ sinh từ `buildOperations` — F1/F2 được đảm bảo ở một chỗ duy nhất.

**Tech Stack:** Next.js 16 App Router, React 19, Redux Toolkit, @xyflow/react, vitest + RTL, zod, Tailwind v4 + shadcn.

**Spec:** `docs/plans/2026-11-14-fe-plan2-core-tree-design.md` (design doc, kèm Rulings + quyết định user Q1/Q2) · nguồn phụ: `docs/planing-refactor-fe/04` (stage 2+3), `05` (F1–F7), `docs/planing-refactor-be/07`, `wireframes/s07-tree.html`, `wireframes/s08-member-form.html`.

## Global Constraints

- Mọi copy hiển thị tiếng Việt, theo wireframe; không nút giả, không link tới trang chưa tồn tại (F6).
- Bất biến F1–F7 (`docs/planing-refactor-fe/05`): F1 payload không `localId`/`clientRef` trong `id`; F2 UI không tự tính field dẫn xuất lưu đi; F3 mọi URL qua `api-client.lib.ts` + `API_PREFIX`; F4 409 phải surfaced, không ghi đè im lặng; F5 UI không đọc `isLeader`/`user.role`/`ADMIN`; F6 không route/menu chết; F7 một tài khoản đúng một cây.
- Prettier frontend: **double quote**; gate thứ tự CI: `prettier --check` (chỉ file touched — án lệ Plan 1) → `lint` → `typecheck` (`pnpm exec tsc --noEmit`) → `test` → `build`. Chạy trong `project/frontend/` (pnpm workdir).
- Mock sau flag `FEATURE_WIREFRAME_MOCKS=1`; handlers đăng ký trong `src/mocks/wireframe/`, seam tự install (`ensureWireframeMocks`).
- Test: vitest `src/**/*.test.{ts,tsx}`, jsdom, pattern Plan 1: `vi.mock` server actions + `next/navigation`.
- Commit message tiếng Anh `<type>(<scope>): <summary>`; mỗi task commit ≥1 lần.
- KHÔNG trong plan: xóa vỏ SaaS toàn repo (Plan 1.5), tab Ảnh/Sự kiện/Lịch sử/Thùng rác (Plan 3), account (Plan 4), `API_PREFIX`→`/api/v1` và tắt mock (Plan 5).

## Review Focus

1. **Lỗi ghi không phải 409** (500/mạng): user bấm *Lưu* giữa lúc sửa → dirty **không bị xóa**, toast lỗi, vẫn lưu lại được sau. → Task 4 test `lưu lỗi 500 giữ dirty set`.
2. **Hai tạo mới tham chiếu nhau trong một batch** (thêm con + quan hệ tới cha cũng vừa tạo): `clientRef` phải resolve được cả hai phía qua `idMap` trước khi ghi `origin`. → Task 4 test `idMap áp dụng cross-reference trong cùng batch`.
3. **Tag UNKNOWN rồi reload**: node vẫn đứng nguyên vị trí, giữ quan hệ, hiện placeholder "Chưa rõ", toggle lớp ẩn cho thấy thông tin thật. → Task 6 test `UNKNOWN sau reload vẫn placeholder và mở được lớp ẩn`.
4. **Deep-link /group với các vai**: OWNER/EDITOR/VIEWER cùng URL → chỉ khác affordance (VIEWER: không *Lưu*/*Sắp xếp*, không kéo node, pan/zoom vẫn được). → Task 3 test `role từ tree-read điều khiển affordance`, Task 4 test `VIEWER kéo node bị chặn`.
5. **409 rồi tải lại**: dirty set bị discard (user xác nhận trong modal), layout session trở về server, generation store = `currentGeneration` — không retry ngầm, không tự ghi đè. → Task 5 test `tải lại sau xung đột reset origin và discard dirty`.

---

### Task 1: Tree types + pure derive layer

**Files:**
- Create: `src/types/tree.types.ts`
- Create: `src/lib/family/derive.ts`
- Test: `src/lib/family/derive.test.ts`

**Interfaces:**
- Produces (dùng ở Task 2–6):
  - `ITreeMember { id: string; fullName: string; gender: string; dateOfBirth?: string; dateOfDeath?: string; isAlive?: boolean; biography?: string; avatarUrl?: string; status: "ACTIVE" | "UNKNOWN"; parentId?: string; spouseId?: string }` — id thật, không `localId`.
  - `ITreeRelationship { id: string; fromId: string; toId: string; kind: "PARENT" | "SPOUSE" }` — **1 chiều** (D9).
  - `ITreeData { familyId: string; groupId: string; members: ITreeMember[]; relationships: ITreeRelationship[]; positions: Record<string, { x: number; y: number }>; generation: number; role: "OWNER" | "EDITOR" | "VIEWER"; groupName: string }`
  - `type ChangeOperation = { type: "MEMBER_CREATE"; clientRef: string; data: Omit<ITreeMember, "id"> } | { type: "MEMBER_UPDATE"; id: string; data: Partial<ITreeMember> } | { type: "RELATION_CREATE"; clientRef: string; fromId: string; toId: string; kind: ITreeRelationship["kind"] } | { type: "RELATION_DELETE"; id: string } | { type: "LAYOUT_SAVE"; positions: { memberId: string; x: number; y: number }[] }` (fromId/toId chấp nhận id thật **hoặc** clientRef — F1: không lẫn vào `id` của update).
  - `computeGenerations(members, relationships): Record<string, number>` — BFS từ gốc; chu trình → 0.
  - `materializeRelationships(relationships): ITreeRelationship[]` — thêm bản đảo chiều **chỉ để vẽ**, output không bao giờ vào payload.
  - `buildOperations(origin: ITreeData, dirty: DirtySet): ChangeOperation[]` với `DirtySet { created: Map<string, ITreeMember & { clientRef: string }>; updated: Map<string, Partial<ITreeMember>>; deletedRelations: Set<string>; createdRelations: ...; layout: Record<string, {x,y}> | null }` — hình thể `DirtySet` do implementer chốt theo slice Task 2, test định nghĩa hành vi.
  - `applyIdMap(tree: ITreeData, idMap: Record<string, string>): ITreeData`
  - `layoutTree(members, relationships): Record<string, { x: number; y: number }>` — thuật toán hiện có trong `group-content.tsx:183-280` (`getLayoutedElements`, NODE_WIDTH 150/SPOUSE_GAP 24/SIBLING_GAP 40/RANK_SEP 160) chuyển nguyên trạng thành pure fn.

- [ ] **Step 1: Viết test fail cho `computeGenerations`** — cây mẫu 2 thế hệ (cha, mẹ, 2 con, 1 spouse pair): `{ cha: 0, con: 1 }`; node trong chu trình A→B→A: cả hai `0`, không throw.
- [ ] **Step 2: Chạy verify fail** — `pnpm test -- src/lib/family/derive.test.ts` (expect FAIL: module chưa tồn tại).
- [ ] **Step 3: Implement `tree.types.ts` + `computeGenerations` + `materializeRelationships`** trong `derive.ts`.
- [ ] **Step 4: Thêm test + implement `layoutTree`** (port từ `getLayoutedElements`; test pin: 2 con cạnh nhau cách `NODE_WIDTH*2+SIBLING_GAP`, cha mẹ cách `RANK_SEP`; spouse pair rộng `NODE_WIDTH*2+SPOUSE_GAP`). Xóa hàm gốc khỏi `group-content.tsx`, tạm import `layoutTree` vào chỗ cũ (giữ app chạy; Task 3 thay toàn bộ consumer).
- [ ] **Step 5: Thêm test + implement `buildOperations` + `applyIdMap`** — test: member mới chỉ sinh `MEMBER_CREATE` với `clientRef`, không có field `id`; update chỉ gửi diff; relation tới member `clientRef` cho phép `fromId: "tmp-1"`; `applyIdMap` thay `tmp-1`→`m_42` cả trong `id` member lẫn `fromId/toId` relations; output không chứa `generation`/`localId` (F1, F2 — assert `JSON.stringify(ops)` không match `/localId|"generation"/`).
- [ ] **Step 6: Chạy suite pass** + `pnpm exec tsc --noEmit` sạch.
- [ ] **Step 7: Commit** `feat(family): pure tree types and derive layer`.

### Task 2: Mock read path + tree server action

**Files:**
- Modify: `src/mocks/wireframe/db.ts` (seed tree)
- Create: `src/mocks/wireframe/family.mock.ts`
- Modify: `src/lib/api/api-client.lib.ts` (thêm `family.applyChanges`, `family.searchMembers`, `family.assignPhoto`; xóa entry `syncFamily`)
- Create: `src/modules/family/tree.actions.ts` (actions mới; `family.actions.ts` cũ xử ở Task 4)
- Test: `src/mocks/wireframe/family.mock.test.ts`, `src/modules/family/tree.actions.test.ts`
- Create: `docs/contracts/family.md`

**Interfaces:**
- Consumes: `ITreeData` (Task 1), registry `registerMock` + seed `grp_demo`, users `u1/owner_demo`, `demo` (Plan 1 Task 3).
- Produces:
  - Mock `GET ${API_PREFIX}/family/:groupId` → envelope `data: { id, groupId, members, relationships, generation, positions }` (seed: 7 members/2 thế hệ theo wireframe s07, 1 tree rỗng cho `owner_demo` mới); sai `baseGeneration` không áp cho read.
  - Mock `GET ${API_PREFIX}/group-family/:groupId` → `data.group = { id, name, role }` với `role` = vai người gọi theo `mockUserIdFromToken` (u1→OWNER, demo→VIEWER — seed thêm membership `grp_demo` role VIEWER cho `demo`).
  - `getFamilyTreeAction(groupId): Promise<ITreeData | null>` — gộp 2 GET, map response → `ITreeData` (positions mặc định `layoutTree(...)` khi rỗng).
  - `searchMembersAction(groupId, q): Promise<ITreeMember[]>` mock `GET ${API_PREFIX}/family/:groupId/members?q=` (scoped, không lộ người nhóm khác).
  - `db.families: Record<groupId, { members, relationships, positions, generation }>` — state mutable cho Task 3/4 ghi vào.

- [ ] **Step 1: Test fail** — `family.mock.test.ts`: read trả `generation: 1`, members có `status: "ACTIVE"`, không `localId`; GET group-family với token u1 → `role OWNER`, token demo → `role VIEWER`, token người ngoài nhóm → 403 envelope `code: 403`.
- [ ] **Step 2: Chạy verify fail.**
- [ ] **Step 3: Implement seed `db.families` + `family.mock.ts` + api-client entries** (URL qua `API_PREFIX`; xóa `syncFamily` entry — grep `sync-data` = 0 sau task này trừ test cũ sẽ sửa ở Task 4).
- [ ] **Step 4: Implement `tree.actions.ts getFamilyTreeAction`** + test action map đúng `ITreeData`, lỗi mạng/null → `null`.
- [ ] **Step 5: Suite pass; viết `docs/contracts/family.md`** — bảng read contract (2 endpoint, shape như trên, trạng thái backend: `role` người gọi **cần thêm**, `positions` **cần thêm**, trỏ `be/07` §1) + bảng search.
- [ ] **Step 6: Commit** `feat(mocks): family tree read endpoints and tree action`.

### Task 3: Store rewrite + provider + tree render từ selector

**Files:**
- Rewrite: `src/store/family/familySlice.ts`
- Create: `src/store/family/familySelectors.ts`
- Modify: `src/store/index.ts` (giữ key `family`), xóa `src/store/family/familyThunk.ts` + `familyThunk.test.ts`
- Modify: `src/app/group/_components/group-content.tsx` (render từ selector), `src/app/group/_components/tree-provider.tsx` (mới)
- Modify: `src/app/group/page.tsx` + `src/app/group/_components/group-content-page*` (resolve groupId/role qua `getFamilyTreeAction` server-side; xóa mọi tham chiếu `isLeader` **trong vùng /group** ở bước này)
- Test: `src/store/family/familySlice.test.ts`, `src/store/family/familySelectors.test.ts`, `src/app/group/_components/tree-affordance.test.tsx`

**Interfaces:**
- Consumes: `ITreeData`, `DirtySet`, `layoutTree` (Task 1), `getFamilyTreeAction` (Task 2).
- Produces:
  - State: `{ status: "loading" | "clean" | "dirty" | "saving" | "conflict"; origin: ITreeData | null; dirty: DirtySet; conflict: { currentGeneration: number } | null }`; reducers `treeLoaded(tree)`, `treeLoading`, `memberUpserted(member)` (create→dirty.created, update→dirty.updated), `memberTagged(id, status)`, `relationAdded(rel with clientRef)`, `relationDeleted(id)`, `layoutMoved(memberId, x, y)`, `saveStarted`, `saveCompleted(tree)`, `saveConflict(currentGeneration)`, `saveFailed(message)`, `conflictReloaded(tree)`, `dirtyDiscarded`.
  - `selectBuildTree(state)` → `{ nodes, edges }` cho @xyflow: node data `ITreeMember`, node UNKNOWN → `data.placeholder: true`, edge từ `materializeRelationships`; positions = `origin.positions` merge `dirty.layout`.
  - `selectRole(state): ITreeData["role"] | null`, `selectDirty(state)`, `selectSaveState`.
  - `TreeProvider` (client): mount → dispatch load với `tree` prop từ server; giữ `nodesDraggable = role !== "VIEWER"`; `onNodeDragStop` → `layoutMoved` (session-only, không localStorage — **grep `ff:layout` phải = 0**).
- [ ] **Step 1: Test fail slice** — `treeLoaded` → `status clean`; `memberUpserted` mới → `status dirty`, vào `dirty.created`; `saveCompleted(tree)` → origin = tree, dirty trống, `status clean`.
- [ ] **Step 2: Verify fail → implement slice + selectors** (Step 3 chạy pass).
- [ ] **Step 3: Test selectors** — `selectBuildTree` với seed 7 người + 1 member `status UNKNOWN`: đúng số node/edge, node UNKNOWN có `placeholder: true`; drag position override origin; **chu trình test**: 2 rel vòng nhau → không crash, gen 0.
- [ ] **Step 4: Rewrite page/provider/content** — `page.tsx` (server): không `groupId` searchParam → resolve từ `getFamilyTreeAction`? Không: thiếu groupId → `getCurrentUserAction` (Plan 1): chưa login → `/auth?callbackUrl=`; login có groupId → redirect `/group?groupId=`; không cây → `/invite`. Xóa `saveFamilyDraft`/`deleteFamily` imports mọi nơi (panel-editor tạm ẩn 2 nút *Tạo sơ đồ*/*Xóa toàn bộ* — Q2 user; *Lưu*/*Sắp xếp* tạm dispatch `saveStarted` no-op, wire thật Task 4).
- [ ] **Step 5: Test affordance theo role (Review Focus 4)** — render TreeProvider với `role: "VIEWER"`: không có nút *Lưu*/*Sắp xếp*, ReactFlow `nodesDraggable=false`; với `EDITOR`: có 2 nút.
- [ ] **Step 6: Typecheck + suite pass. Commit** `refactor(family): dirty-set store with role-gated tree render`.

### Task 4: Batch save path — mock write + actions + nút Lưu/Sắp xếp

**Files:**
- Modify: `src/mocks/wireframe/family.mock.ts` (`POST /family/:groupId/changes`)
- Modify: `src/modules/family/tree.actions.ts` (thêm `applyChangesAction`)
- Rewrite: `src/modules/family/family.actions.ts` → còn 2 hàm (`getFamilyData` gộp vào tree.actions, `UpdatefamilyInfo` xóa; xóa `SyncFamilyAction`, `DeleteFamilyAction`, `SyncFamilyDtoSchema` trong `src/modules/family/family-schemas/...` nếu tồn tại)
- Modify: `src/app/group/_components/menu-editor/panel-editor.tsx` (nút *Lưu*/*Sắp xếp* + **sửa bug `useRouter()` trong catch §14** — đổi thành router từ closure component)
- Delete: `src/store/family/familyThunk.ts` consumers còn lại (xóa hẳn file nếu Task 3 chưa)
- Test: mở rộng `family.mock.test.ts`, `tree.actions.test.ts`, mới `panel-editor.test.tsx`

**Interfaces:**
- Consumes: `buildOperations`, `applyIdMap`, `DirtySet`, slice reducers `saveStarted/saveCompleted/saveConflict/saveFailed` (Task 1, 3), `db.families` (Task 2).
- Produces:
  - Mock `POST ${API_PREFIX}/family/:groupId/changes`: body `{ familyId, baseGeneration, operations }`; `baseGeneration !== db.generation` → 409 `{ data: { currentGeneration }, errors: { generation: ["STALE_GENERATION"] } }`; khớp → apply ops vào `db.families` (create gán id `mem_N` + `idMap`, `LAYOUT_SAVE positions: []` → `layoutTree` server-side, update/relations), `generation + 1`, trả `data: { generation, idMap, tree }` với **tree đầy đủ** (members+relationships+positions — FE vẽ lại từ đây, không dùng dữ liệu gửi lên).
  - `applyChangesAction(groupId, req): Promise<{ ok: true; tree: ITreeData } | { ok: false; kind: "conflict"; currentGeneration: number } | { ok: false; kind: "error"; message: string }` — bắt `ServiceError`, đọc `err.data.currentGeneration` (plumbing Plan 1 `5f6211e`).
  - `handleSaveTree(dispatch, getState, groupId)` trong `panel-editor` (hoặc helper `useTreeSave()`): `buildOperations` → luôn nối `LAYOUT_SAVE` với positions session nếu dirty.layout có (04 3.11) → `saveStarted` → action → branch 3 kết quả; thành công `saveCompleted(tree)`.
  - Nút *Sắp xếp*: dispatch `saveStarted` + gửi `{ operations: [{ type: "LAYOUT_SAVE", positions: [] }] }` (server tự arrange), vẽ lại từ response.
- [ ] **Step 1: Test fail mock** — batch 3 ops (create con + rel từ cha thật + update 1 người) với `baseGeneration` đúng → 200, `idMap` có `tmp-*`, `generation` tăng 1, tree trả về chứa member mới id thật. sai `baseGeneration` → 409 + `currentGeneration`. **Review Focus 2**: create 2 member + rel giữa 2 clientRef → idMap resolve cả hai phía.
- [ ] **Step 2: Verify fail → implement mock + action.**
- [ ] **Step 3: Test action mapping** — envelope 200 → `{ok:true,tree}`; ServiceError 409 có data → `{ok:false,kind:"conflict",currentGeneration:14}`; ServiceError khác/null → `{ok:false,kind:"error"}`. **Review Focus 1**: test `handleSaveTree` với error 500 → dispatch `saveFailed`, `status` quay `dirty`, dirty không mất.
- [ ] **Step 4: Wire panel-editor** — 2 nút + fix `useRouter()` trong catch (test `panel-editor.test.tsx`: mock action reject 401 → `router.push("/auth?mode=login&callbackUrl=...")` với router từ hook component, không gọi `useRouter()` trong catch).
- [ ] **Step 5: Grep gate mini**: `syncFamily|SyncFamilyDtoSchema|sync-data|saveFamilyDraft|deleteFamily` → 0 hits production (test fixtures cho phép, ghi chú). Payload test: assert `buildOperations` output không chứa `localId` (F1).
- [ ] **Step 6: Suite + typecheck pass. Commit** `feat(family): batch changes write path with save and arrange actions`.

### Task 5: 409 conflict modal

**Files:**
- Create: `src/app/group/_components/tree-conflict-dialog.tsx`
- Modify: `group-content.tsx` (render dialog khi `selectSaveState === "conflict"`)
- Test: `src/app/group/_components/tree-conflict-dialog.test.tsx`

**Interfaces:**
- Consumes: `state.family.conflict.currentGeneration`, `origin.generation`, reducers `conflictReloaded(tree)`/`dirtyDiscarded`, `getFamilyTreeAction` (Task 2, 3).
- Produces: Dialog copy: title "Dữ liệu đã thay đổi", body "Ai đó vừa lưu (thế hệ `origin.generation` → `currentGeneration`). Cây của bạn chưa mất gì — hãy tải lại rồi sửa tiếp."; 2 action: **"Tải lại cây"** (fetch tree mới → `conflictReloaded`, discard dirty — Review Focus 5), **"Giờ tôi sửa tiếp"** (đóng dialog, giữ nguyên status conflict + dirty — không tự retry ngầm). **Không** link "xem lịch sử" (trang chưa tồn tại — F6, Ruling 3): thay bằng disclosure "Thay đổi chờ của bạn" list `buildOperations` hiện tại (label tiếng Việt từng op).
- [ ] **Step 1: Test fail** — render với conflict `14` vs origin `12`: hiện 2 con số verbatim; bấm "Tải lại cây" → `getFamilyTreeAction` được gọi, dispatch `conflictReloaded`; dirty sau reload rỗng.
- [ ] **Step 2: Verify fail → implement dialog** (shadcn Dialog; copy tiếng Việt ở trên).
- [ ] **Step 3: Test disclosure** — dirty 2 ops → list hiện "Thêm người: X", "Cập nhật: Y" đúng nhãn; test không có `a[href]` nào trỏ `/group/activity` (F6 pin).
- [ ] **Step 4: Suite pass. Commit** `feat(group): save-conflict dialog with reload and pending-changes disclosure`.

### Task 6: Member form s08 + UNKNOWN tag + lớp ẩn

**Files:**
- Create: `src/app/group/_components/member-form-sheet.tsx` (gộp thay `member-form-*`/`add-family-member-*` cũ trong `/group` — kiểm tra tên thật bằng glob trước khi xóa file cũ, xóa file cũ cùng task)
- Modify: `member-detail popup/click node flow` hiện có, toolbar cây (`Hiện lớp ẩn` toggle)
- Test: `member-form-sheet.test.tsx`, `src/lib/family/derive.test.ts` mở rộng (tag round-trip)

**Interfaces:**
- Consumes: reducers `memberUpserted/relationAdded/memberTagged`, `buildOperations` (MEMBER_CREATE + RELATION_CREATE atomic), `TreeProvider` dispatch.
- Produces:
  - Sheet fields theo s08: Họ và tên*, Giới tính, Ngày sinh, Ngày mất, Còn sống (checkbox), Tiểu sử, **Cha** (select từ members hiện có), **Mẹ** (select), Ảnh (chọn ảnh có sẵn — mock photos `db.photos`, **không** upload thật); submit thêm mới = `memberUpserted` (clientRef `tmp_<nextId>`) + nếu Cha/Mẹ → `relationAdded` PARENT; edit = `memberUpserted` update path + đổi Cha/Mẹ → `relationDeleted` cũ + `relationAdded` mới.
  - Validation zod (`memberFormSchema`): `fullName` required "Nhập họ tên"; date format ISO; copy lỗi tiếng Việt.
  - Action "Đánh dấu không rõ" / "Bỏ đánh dấu": từ detail sheet + context menu node; dispatch `memberTagged(id, "UNKNOWN"|"ACTIVE")` → dirty.updated; node UNKNOWN vẽ placeholder "Chưa rõ" (Task 3 selector đã pin).
  - Toggle toolbar `Hiện lớp ẩn` (useState trong provider, session-only): bật → placeholder hiện `fullName` thật + badge "Chưa rõ"; **mặc định tắt**; VIEWER được bật toggle (chỉ là hiển thị).
- [ ] **Step 1: Test fail form** — render thêm mới: nhập tên + chọn Cha → submit → `dirty.created` có 1 member `clientRef`, `dirty.createdRelations` có `RELATION_CREATE` `fromId` = id cha thật; thiếu tên → "Nhập họ tên", không dispatch.
- [ ] **Step 2: Verify fail → implement sheet** (shadcn Sheet + RHF/zod như auth forms Plan 1, double quotes).
- [ ] **Step 3: Test tag + lớp ẩn (Review Focus 3)** — tag 1 node → saveCompleted (mock) → reload origin mới → selector vẫn `placeholder: true`; mở toggle → text tên thật hiện; "Bỏ đánh dấu" → status ACTIVE vào dirty.updated.
- [ ] **Step 4: Test edit đổi cha**: RELATION_DELETE cũ + RELATION_CREATE mới trong cùng dirty.
- [ ] **Step 5: Xóa form cũ không importer (grep trước), suite pass. Commit** `feat(group): unified member form with parent selection and UNKNOWN tag layer`.

### Task 7: Vai trò từ tree-read + drawer thật + xóa isLeader toàn cục

**Files:**
- Modify: `family-info-drawer.tsx`, `family-setting-drawer.tsx`, `src/modules/group-family/group-family.actions.ts` (thêm `updateMemberRoleAction` wire thật, `transferOwnershipAction`; xóa `quitGroupAction` usage), xóa entry `groupMember.changeLeader` trong `api-client.lib.ts`
- Modify: `src/mocks/wireframe/group.mock.ts` + `auth.mock.ts`/`invite.mock.ts` (bỏ `isLeader` mọi response; thêm mock `PATCH ${API_PREFIX}/group-member/:membershipId` body `{ role }` chặn `OWNER`→400; thêm `PATCH ${API_PREFIX}/group-family/:groupId/transfer-ownership` body `{ memberId }`)
- Modify: `docs/contracts/invite.md`, `docs/contracts/group.md` (bỏ isLeader — Ruling 6), tạo mới bảng role/transfer trong `docs/contracts/group.md`
- Test: `family-drawers.test.tsx`, `group.mock.test.ts` mở rộng

**Interfaces:**
- Consumes: `ITreeData.role` + `groupMembers` (task này thêm vào read mock: `db.groupMembers` với `{ membershipId, userId, name, role }`, **không** `isLeader`; `getFamilyTreeAction` map vào `ITreeData.groupMembers?: IGroupMemberEntry[]` — extend type Task 1 file nếu cần, ghi rõ trong brief Task 1 đã không có → implementer Task 7 được sửa `tree.types.ts`).
- Produces:
  - Drawer *Đổi vai trò*: select EDITOR/VIEWER cho từng member (chỉ OWNER thấy), gọi `updateMemberRoleAction(groupId, membershipId, role)` → refetch tree; thử `OWNER` bị UI ẩn + mock 400.
  - Sheet *Chuyển quyền sở hữu*: chọn người nhận (1 bước), dialog cảnh báo "Bạn sẽ còn quyền Biên tập, không bị mất truy cập.", gọi transfer → mock cập nhật db, refetch → role của tôi EDITOR, người nhận OWNER.
  - Xóa **hẵn** nút *Rời khỏi nhóm* + `quitGroupAction` call (Q16; apiClient `quitGroup` entry giữ hay xóa theo F6 — xóa entry, backend giữ endpoint).
  - `isLeader`: xóa khỏi `IResponseJoinGroupDto`/invite mock/contracts → **grep `isLeader` = 0 trong src + docs/contracts** (Ruling 8).
- [ ] **Step 1: Test fail mock role/transfer** (db chuyển state đúng, 400 OWNER, 403 khi người gọi không OWNER).
- [ ] **Step 2: Verify fail → implement mocks + actions + types.**
- [ ] **Step 3: Test drawers** — role OWNER từ tree data: thấy select đổi vai + nút transfer; role EDITOR: không thấy; đổi vai gọi action đúng membershipId; không còn text "Rời khỏi nhóm" render được (queryByText null).
- [ ] **Step 4: Grep gate `isLeader` = 0; cập nhật contracts; suite pass. Commit** `refactor(group): role source from tree read, wired role-change and ownership transfer`.

### Task 8: Pin ảnh node (Q14 snapshot) + gán tay

**Files:**
- Modify: `family.mock.ts`/`group.mock.ts` (thêm `photoId` snapshot vào db photo per pin; endpoint `PATCH group-family/:groupId/pin` body `{ memberId, photoId }`, `PATCH family/:memberId/photo` (edit)), `api-client.lib.ts` (`groupFamily.pinMember` đã có — sửa body note; thêm `family.assignPhoto`)
- Modify: member detail sheet: checkbox copy **"Gắn ảnh của tôi vào node này"** (thay "Đây là tôi"), grid ảnh có sẵn để gán tay (chỉ EDITOR/OWNER)
- Modify: node render: avatar = `member.photoId` snapshot resolve từ `db.photos` mock, **không** đọc động avatar người dùng
- Test: `tree-photo.test.tsx` + mock tests

**Interfaces:**
- Produces: `pinSelfAction(groupId, memberId, photoId)` / `assignPhotoAction(groupId, memberId, photoId)` — gọi ngay (không dirty set, Ruling 4), thành công refetch tree.
- [ ] **Step 1: Test fail mock**: pin snapshot — pin member với photoId `ph_1` lúc avatar user = `ph_1`; đổi `db.photos`/avatar user sang `ph_2`; tree read vẫn trả node photo `ph_1` (验收 04 stage 2). Gửi `memberId` của tài khoản khác khi self-pin → 403 (chỉ pin node của chính mình).
- [ ] **Step 2: Verify fail → implement mocks + actions + api-client entries + contract rows (family.md: pin = snapshot, cần backend field `photoId` lúc pin).**
- [ ] **Step 3: Test UI**: checkbox label verbatim "Gắn ảnh của tôi vào node này"; EDITOR thấy grid gán tay, VIEWER không; node render img/avatar theo snapshot.
- [ ] **Step 4: Suite pass. Commit** `feat(group): node photo pin snapshot and manual assignment`.

### Task 9: Tìm người trên cây (popup s07)

**Files:**
- Modify: toolbar `group-content.tsx` (nút kính lúp + dialog như wireframe s07), dùng `searchMembersAction` (Task 2)
- Test: `member-search.test.tsx`

**Interfaces:**
- Consumes: `searchMembersAction(groupId, q)` (Task 2), ReactFlow `setCenter`/node ref.
- Produces: Dialog search: debounce 250ms, kết quả click → focus node + highlight (state session-only); node UNKNOWN không hiện trong kết quả khi lớp ẩn tắt (assert scope).
- [ ] **Step 1: Test fail** — render, gõ "Nguy", chờ debounce → danh sách khớp; click kết quả → hàm focus được gọi với memberId; UNKNOWN member không xuất hiện (mặc định).
- [ ] **Step 2: Verify fail → implement dialog** (shadcn Dialog + input; fetch qua action, không inline `/api`).
- [ ] **Step 3: Suite pass. Commit** `feat(group): member search popup focusing tree nodes`.

### Task 10: Verification gates + live smoke + docs

**Files:**
- Modify: `docs/contracts/family.md` (tick trạng thái backend từng mục, trỏ `be/07` §6 thứ tự ưu tiên), `AGENTS.md` không đổi
- Test: mới `src/app/group/group-acceptance.test.tsx` nếu cần ghép test còn thiếu

**Interfaces:**
- Consumes: toàn bộ Task 1–9.

- [ ] **Step 1:** `pnpm exec prettier --check src` (file touched) → `pnpm lint` → `pnpm exec tsc --noEmit` → `pnpm test` → `pnpm build` — all green, HEAD = commits plan.
- [ ] **Step 2: Grep gates (kết quả = 0 production hits; test fixtures phải ghi chú):** `syncFamily|SyncFamilyDtoSchema|sync-data|saveFamilyDraft|localId` trong `src/` payload paths · `isLeader|ff:layout|ff:pin|readLocalLayout` · `localStorage` trong `src/app/group/` · `"/api/` literal ngoài `api-client.lib.ts` (F3) · `Tạo sơ đồ|Xóa toàn bộ|Rời khỏi nhóm` copy đã gỡ.
- [ ] **Step 3: Live smoke với dev server + `FEATURE_WIREFRAME_MOCKS=1`** (controller chạy): login `u1` → `/group?groupId=grp_demo` render cây seed → thêm 1 người + quan hệ → Lưu → **đúng 1 POST /changes** (log dev) → reload còn người mới · đổi role VIEWER (cookie demo) → không có nút Lưu · đụng generation (2 tab) → modal hiện 2 số · tag UNKNOWN → reload → placeholder + lớp ẩn mở được · tìm "Hà" → focus node.
- [ ] **Step 4: `git log 0828967..HEAD --oneline` khớp từng task; commit `chore(group): plan2 verification gates and smoke record`.**

---

## Self-review notes (controller, đã chạy)

- Spec coverage: 04 stage-2 2.1–2.8 → Task 3/7/8 (2.5c/2.5d/2.6 đã xong Plan 1; 2.1 x-user-role real mode deferred — mock-mode đủ cho验收 plan này, ghi Ruling); stage-3 3.0→T1, 3.1–3.5→T1/3/4, 3.6–3.9→T4/5, 3.10–3.12→T3/4 (3.12 API_PREFIX = non-goal), 3.14→T4 (gỡ 2 nút Q2). User Q1→T6, Q2→T3/4.
- Type consistency: `ITreeData`/`DirtySet`/`ChangeOperation` định nghĩa T1, dùng đúng tên T2–T10; `getFamilyTreeAction` T2 → T3/5/7; `searchMembersAction` T2 → T9.
- `be/07` cập nhật song song tại T2/4/7/8 (contract docs nằm trong task, không dồn cuối).
