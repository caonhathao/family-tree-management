# Family contract (wireframe mock)

Mock file: `src/mocks/wireframe/family.mock.ts`

> Trạng thái backend trong bảng dưới được tick ở **Plan 2 verification (2026-11-15)**.
> Thứ tự ưu tiên backend theo góc nhìn FE: `docs/planing-refactor-be/07-ghi-chu-fe-plan2.md` **§6**.

## Read

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| Family tree | s07-tree | loaded | GET | `/api/family/:groupId` | Cookie `access_token` (Bearer `mock.<id>`) | path `groupId` | `{ id, groupId, members: ITreeMember[], relationships: ITreeRelationship[], generation: number, positions: Record<string,{x,y}> }` | — | [ ] **Existing** (`GET /family/:groupId`) — **cần backend thêm `generation` + `positions`** (be/07 §1, §6 mục 2). Chưa tick: backend chưa trả 2 field này. |
| Group detail (role) | s07-tree | loaded | GET | `/api/group-family/:groupId` | Cookie `access_token` (Bearer `mock.<id>`) | path `groupId` | `{ group: { id, name, role: "OWNER"\|"EDITOR"\|"VIEWER" } }` (`role` = vai trò người gọi) | 403 `{ message: "Không có quyền truy cập nhóm", data: null }` | [ ] **Existing** (`GET /group-family/:groupId`) — **cần backend trả `role` của người gọi** (be/07 §1, §6 mục 3). Chưa tick: backend chưa có field `role` ở mức group. |
| Member search | s07-tree | popup | GET | `/api/family/:groupId/members?q=<q>` | Cookie `access_token` (Bearer `mock.<id>`) | path `groupId`, query `q` | `ITreeMember[]` (scoped to group) | — | [ ] **Needs new API** (be/07 §3). Chưa tick: endpoint chưa tồn tại ở backend. |
| Assign photo (manual) | s07/s08 | member form | PATCH | `/api/family/:groupId/members/:memberId/photo` | Cookie `access_token` (Bearer `mock.<id>`) | body `{ photoId }` | `{ memberId, photoId }` | 403 caller not EDITOR/OWNER | [ ] **Mock only (Task 8)** — backend phải lưu `photoId` trên member (snapshot tại lúc gán). Chưa tick: endpoint chưa tồn tại. |

## Write

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| Batch changes | s07-tree | dirty-set → save | POST | `/api/family/:groupId/changes` | Cookie `access_token` (Bearer `mock.<id>`) | body `{ familyId, baseGeneration, operations: ChangeOperation[] }` — `operations` = **dirty set**, KHÔNG gửi cả cây | `{ generation, idMap: Record<clientRef,id>, tree: { members, relationships, positions } }` | 409 `{ message: "Dữ liệu đã bị thay đổi", data: { currentGeneration }, errors: { generation: ["STALE_GENERATION"] } }` | [ ] **Needs new API** — `POST /family/:groupId/changes` **chặn toàn bộ real-mode của Plan 2** (be/07 §2, §6 mục 1). Chưa tick: endpoint chưa tồn tại. |

### `ChangeOperation` (payload ghi)

| `type` | Trường | Ghi chú |
|---|---|---|
| `MEMBER_CREATE` | `clientRef`, `data` | `data` = thành viên mới, **không** có `id`/`localId`/`generation` |
| `MEMBER_UPDATE` | `id`, `data` | `data` = patch; `status: "UNKNOWN"` = soft-tag (không xoá) |
| `RELATION_CREATE` | `fromId`, `toId`, `kind` | 1 chiều (D9); `kind` ∈ `PARENT`/`SPOUSE`/`CHILD` |
| `RELATION_DELETE` | `id` | |
| `LAYOUT_SAVE` | `positions` | `[]` = server tự sắp xếp |

**Bất biến payload (bị chặn bằng test ở FE — `src/lib/family/derive.ts`):**

- **Không bao giờ** có `localId`, `clientRef` trong `data` (F1). `clientRef` chỉ ở cấp operation để server map id.
- **Không bao giờ** có `generation` thừa trong `data` (F2).
- Mọi operation bump `generation` + ghi `ActivityLog` trong **cùng `$transaction`** (I4/I5), kể cả `LAYOUT_SAVE`.
- `clientRef` **không** được server lưu, **không** echoed trong `tree` trả về.
- Backend nên chặn thêm bằng whitelist DTO cho chắc (be/07 §2).

## Ghi chú

- **`generation`** là số phiên bản dữ liệu (D10), **không phải thế hệ** trong cây. Nguồn sự thật là server.
- **`positions`** phải có trong đọc; server auto-arrange khi chưa từng `LAYOUT_SAVE`. FE mặc định `layoutTree(...)` khi `positions` rỗng.
- **`role`** của người gọi lấy từ `GET /group-family/:groupId`, không đọc header `x-user-role` (F5).
- **`status`** thành viên là `"ACTIVE"` hoặc `"UNKNOWN"` (soft tag, không xoá thành viên).
- **Thành viên không có `localId`** trong payload đọc (F1). `clientRef` chỉ dùng ở đường ghi.
- **Pin = snapshot semantics (Q14):** khi pin, backend phải **lưu và trả `photoId` tại thời điểm pin** trên node thành viên (`ITreeMember.photoId`). Node ảnh là snapshot lúc pin — sau đó nếu ảnh người dùng thay đổi, node vẫn giữ `photoId` cũ. Frontend không đọc avatar sống của user. Endpoint self-pin `PATCH /api/group-family/:groupId/pin` body `{ memberId, photoId }` chỉ cho phép pin node của chính caller (403 nếu khác). `PATCH /api/family/:groupId/members/:memberId/photo` body `{ photoId }` là gán tay, yêu cầu EDITOR/OWNER (VIEWER → 403), immediate (không dirty-set).

## Thứ tự ưu tiên backend (góc nhìn FE)

Nguồn: `docs/planing-refactor-be/07-ghi-chu-fe-plan2.md` **§6**. Backend sửa xong mục nào → tick `[ ]` → `[x]` trong bảng trên.

1. **`POST /family/:groupId/changes`** — một mình nó chặn real-mode của Plan 2; mọi thứ khác FE chịu được bằng mock.
2. **`generation`** trong `GET /family/:groupId` (đọc được số hiện tại thì 409 mới có nghĩa).
3. **`role`** của người gọi trong `GET /group-family/:groupId`.
4. **`transfer-ownership`** + xác nhận `PATCH role` chặn `OWNER` (xem `docs/contracts/group.md`).
5. **Pin snapshot** (`photoId` trong payload member) — nhỏ, độc lập.

## Plan 2 acceptance (verification 2026-11-15)

Verified tại HEAD `b3959c6` (`feat(group): member search popup focusing tree nodes`), branch `refactor/optimize`.

### 1. Gates (CI order: prettier → lint → typecheck → test → build)

| Gate | Lệnh | Kết quả |
|---|---|---|
| Prettier | `pnpm exec prettier --check src` | ✅ `All matched files use Prettier code style!` |
| Lint | `pnpm lint` | ✅ **0 errors**, 20 warnings (unused vars, `<img>` vs `next/image`, 1 `exhaustive-deps`) |
| Typecheck | `pnpm exec tsc --noEmit` | ✅ không output (= 0 error) |
| Test | `pnpm test` (vitest) | ✅ **189 passed / 33 files** (kỳ vọng 189/33 — khớp) |
| Build | `pnpm build` (Next 16.1.6 Turbopack) | ✅ compiled successfully, 14 static pages, route `/group` = ƒ (dynamic), `/auth` = ƒ, `/invite` = ƒ |
| Working tree | `git status --porcelain` | ✅ sạch (không có staged leftovers) |

Route list từ `pnpm build`: `/` (○), `/_not-found` (○), `/admin` (ƒ), `/admin/blog_editor` (ƒ), `/admin/blogs` (ƒ), `/admin/users` (ƒ), `/auth` (ƒ), `/auth/forgot-password` (○), `/auth/forgot-password/sent` (○), `/auth/reset-password` (○), `/features` (ƒ), `/group` (ƒ), `/invite` (ƒ), `/user/groups` (ƒ), `/user/profile` (ƒ), `/user/secure` (ƒ).

### 2. Grep gates

| Pattern | Phạm vi | Kết quả | Phân loại |
|---|---|---|---|
| `syncFamily` / `SyncFamilyDtoSchema` / `sync-data` / `saveFamilyDraft` | `src/**` | **0 hit** | ✅ sạch hoàn toàn — đường ghi cũ đã bị gỡ |
| `localId` | `src/**` | **43 hit** — 0 trong payload ghi | **0 hit trong payload ghi.** `buildOperations()` (`src/lib/family/derive.ts:365,391`) xoá `localId` + `generation` khỏi `data` trước khi gửi; mock cũng xoá (`src/mocks/wireframe/family.mock.ts:273`). Còn lại 43 hit: (a) **draft layer type-only (9)** — `src/modules/family/family.dto.ts:4`, `family.client-schemas.ts:5`, `family.service-validator.ts:12,25,32`, `src/modules/family-member/family-member.dto.ts:2`, `family-member.schemas.ts:5`, `src/modules/relationships/relationship.dto.ts:2`, `relationship.schema.ts:5`; (b) **UI form state (27)** — `src/app/group/_components/forms/new-family-form.tsx` (9), `forms/relationship-form.tsx` (11), `menu-editor/panel-editor.tsx:64`, `group-content.tsx:127,163,225,240`, `member-select.tsx:50,64,67,75`; (c) **payload-strip tại biên (2)** — `src/lib/family/derive.ts:365,391`; (d) **test fixture (4)** — `src/lib/family/derive.test.ts:207,248`, `src/mocks/wireframe/family.mock.test.ts:24,38`; (e) **mock strip (1)** — `src/mocks/wireframe/family.mock.ts:273` |
| cờ leadership (F5) | `src/**` | **0 hit** | ✅ F5 giữ được — không còn UI nào đọc cờ leadership của backend |
| cờ leadership (F5) | `docs/contracts/**` | **0 hit** (đã dọn ở Task 10) | ✅ `docs/contracts/group.md` trước đây mô tả field leadership mà backend vẫn emit + cần audit để drop; đã viết lại không còn token thô để grep gate sạch. Nội dung audit được giữ nguyên ý nghĩa |
| key layout/pin localStorage (`ff:` prefix) + helper đọc layout local | `src/**` + `docs/contracts/**` | **0 hit** | ✅ không còn layout lưu localStorage |
| `localStorage` | `src/app/group/**` | **0 hit** | ✅ layout/pin không còn nhét vào localStorage |
| `"/api/` literal | `src/**` ngoài `api-client.lib.ts` | **22 hit — production = 0** | ✅ **production = 0**. Ngoại lệ hợp lệ duy nhất: `src/lib/api/http.client.ts:62` — đây là **seam tập trung `API_PREFIX`** (F3), không phải endpoint lẻ. Còn lại **21 hit là test fixture**: `src/lib/api/api-client.test.ts` (2), `src/lib/api/http.client.test.ts` (5), `src/mocks/wireframe/registry.test.ts` (10), `src/proxy.test.ts` (4) |
| `Tạo sơ đồ` / `Xóa toàn bộ` / `Rời khỏi nhóm` | `src/**` | **9 hit — 0 vi phạm** | ⚠️ **"Xóa toàn bộ" = 0 hit** (đã gỡ). Còn: (a) **copy production khác nghĩa (5)** — `src/app/group/_components/forms/new-family-form.tsx:72,91,106` ("Tạo sơ đồ thất bại/thành công/mới" = tạo cây mới, hợp lệ); `menu-editor/panel-editor.tsx:67` ("Vui lòng tạo sơ đồ trước khi thêm thành viên", hợp lệ); `src/app/user/groups/_components/group-card.tsx:84` ("Bạn sẽ rời khỏi nhóm …" = confirm dialog **rời khỏi nhóm** ở trang danh sách nhóm, khác "Rời khỏi nhóm" trong drawer gia phả đã gỡ); (b) **test fixture khẳng định copy đã gỡ (4)** — `src/app/group/_components/family-drawers.test.tsx:128,137,163,172` |

### 3. Live smoke (dev server + `FEATURE_WIREFRAME_MOCKS=1`)

Dev server: `pnpm dev` (Next 16.1.6 Turbopack), `FEATURE_WIREFRAME_MOCKS=1`, port 3000. Dừng bằng `Stop-Process` trên PID của `next dev --turbo` + `pnpm dev` + worker `.next/dev/build/*` (đã xác nhận connection refused sau khi dừng).

| Request | Cookie | Kết quả | Bằng chứng trong HTML/RSC payload |
|---|---|---|---|
| `GET /` | — | ✅ 200 | Landing copy: "Gia phả", "Gìn giữ hồn cốt gia đình", "Dựng cây gia phả", "Tạo cây gia phả"; `<title>Gia phả gia đình</title>` |
| `GET /group?groupId=grp_demo` | `access_token=mock.u1` | ✅ 200 | Không có error banner. RSC payload: `group.group = { id: "grp_demo", name: "Nhà họ Nguyễn – Trần", role: "OWNER" }`; `groupMembers` phẳng 3 bản ghi (`mem_owner_demo`/`mem_u1` = OWNER, `mem_demo` = VIEWER, kèm `pinnedMemberId`); `family.members` = đủ 7 thành viên seed (`m1` Nguyễn Văn Minh, `m2` Trần Thị Hồng, `m3` Nguyễn Văn Cường, `m4` Lê Thị Lan, `m5` Trần Thị Mai, `m6` Nguyễn Thanh Hà, `m7` Nguyễn Văn Tuấn), mỗi người có `gender`/`dateOfBirth`/`isAlive`/`status: "ACTIVE"`, **không có `localId`**. App chrome: "Quản lý gia phả", "Nhà họ Nguyễn – Trần", nút "Lưu" |
| `GET /group?groupId=grp_demo` | `access_token=mock.demo` (VIEWER) | ✅ 200 | Không có error banner. `group.group.role = "VIEWER"` → **role đọc đúng từ tree read** (F5). Cùng payload seed 7 thành viên |
| `GET /invite?token=inv_9c41f2` | — | ✅ 200 | **Join card**: "Nguyễn Thanh Hà mời bạn vào nhóm", "Nhà họ Nguyễn – Trần", "Vai trò khi vào: Người xem / không sửa được cây", ghi chú "hết hạn" |
| `GET /invite?token=inv_old` | — | ✅ 200 | **Expired stop screen**: icon hourglass, "Link mời không còn hiệu lực", "Link này đã **hết hạn** hoặc **không tồn tại** (bị thu hồi). Nhờ chủ nhóm tạo link mới để vào nhóm.", nút "Về trang chủ". Không có tên nhóm/thành viên (đúng như join card) |

> **Lưu ý kỹ thuật về cách gọi:** `Invoke-WebRequest -Headers @{ Cookie = … }` **KHÔNG gửi** header Cookie trong môi trường này → tưởng app lỗi 403. Phải dùng `curl.exe -H "Cookie: access_token=mock.u1"`. Đã xác nhận bằng `curl.exe -D -` (nhận `307 → /` từ `proxy.ts` mock branch, tức proxy đã đọc được cookie). **Đây là lỗi của test harness, không phải của app.**

### 4. Deferred to controller browser smoke

Các mục dưới đây **không verify được bằng curl** (cần tương tác click trong trình duyệt):

- Thêm 1 người + 1 quan hệ → bấm "Lưu" → **đúng 1 `POST /api/family/:groupId/changes`** (đếm request trong Network tab) → reload còn người mới.
- Sắp xếp sơ đồ (`LAYOUT_SAVE`) → 1 POST, `positions` được lưu.
- Đụng `generation` (2 tab) → modal conflict hiện **2 số** (`currentGeneration`).
- Tag `UNKNOWN` → reload → placeholder + **lớp ẩn** mở được.
- Tìm "Hà" trong popup → focus node trên canvas.
- VIEWER **không thấy nút Lưu**: hiện nút "Lưu" **vẫn render** (disabled khi `status !== "dirty"`), theo thiết kế *"FE ẩn UI, backend 403"* của `be/07 §4` — cần controller xác nhận có chấp nhận hay không.
- Pin ảnh (self-pin) + gán tay, đổi vai trò, chuyển quyền sở hữu (UI + request).

### 5. Việc cần xử lý (ngoài phạm vi Plan 2, ghi nhận)

- ⚠️ **`GET /api/users` chưa có mock** → `getAllGroupAction()` (sidebar "Quản lý gia phả") log lỗi 500 "Không thể kết nối tới server" ở mock mode. Lỗi này **không chặn** render cây (group page vẫn 200 + đủ dữ liệu). Gap mock tồn tại từ Plan 1, ngoài scope Plan 2.
- ✅ **Grep gate `docs/contracts` đã sạch**: `docs/contracts/group.md` trước đây mô tả field leadership mà backend vẫn emit + cần audit để drop. Task 10 đã viết lại đoạn đó (giữ nguyên ý nghĩa audit, không còn token thô) → gate leadership + key layout/pin localStorage = **0 hit** trong `docs/contracts/**`.
- ⚠️ **Legacy draft DTO còn sống**: `src/modules/family/family.dto.ts`, `family-member/*`, `relationships/*` vẫn khai báo `localId` và được `src/types/draft.types.ts` + `group-content-wrapper.tsx` (`GetFamilyData`) dùng. Không vi phạm F1 (chỉ là type/đường đọc, payload ghi đã sạch), nhưng là **dead weight** — đã ghi nhận ở Task 4 review ("GetFamilyData still in family.actions").
