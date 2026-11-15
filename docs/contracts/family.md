# Family contract (wireframe mock)

Mock file: `src/mocks/wireframe/family.mock.ts`

## Read

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| Family tree | s07-tree | loaded | GET | `/api/family/:groupId` | Cookie `access_token` (Bearer `mock.<id>`) | path `groupId` | `{ id, groupId, members: ITreeMember[], relationships: ITreeRelationship[], generation: number, positions: Record<string,{x,y}> }` | — | Existing (`GET /family/:groupId`), needs `generation` + `positions` (be/07 §1) |
| Group detail (role) | s07-tree | loaded | GET | `/api/group-family/:groupId` | Cookie `access_token` (Bearer `mock.<id>`) | path `groupId` | `{ group: { id, name, role: "OWNER"\|"EDITOR"\|"VIEWER" } }` (`role` = vai trò người gọi) | 403 `{ message: "Không có quyền truy cập nhóm", data: null }` | Existing (`GET /group-family/:groupId`), needs `role` of caller (be/07 §1) |
| Member search | s07-tree | popup | GET | `/api/family/:groupId/members?q=<q>` | Cookie `access_token` (Bearer `mock.<id>`) | path `groupId`, query `q` | `ITreeMember[]` (scoped to group) | — | Needs new API (be/07 §3) |
| Assign photo (manual) | s07/s08 | member form | PATCH | `/api/family/:groupId/members/:memberId/photo` | Cookie `access_token` (Bearer `mock.<id>`) | body `{ photoId }` | `{ memberId, photoId }` | 403 caller not EDITOR/OWNER | Mock (Task 8); backend must store `photoId` on member (snapshot at assign time) |

## Ghi chú

- **`generation`** là số phiên bản dữ liệu (D10), **không phải thế hệ** trong cây. Nguồn sự thật là server.
- **`positions`** phải có trong đọc; server auto-arrange khi chưa từng `LAYOUT_SAVE`. FE mặc định `layoutTree(...)` khi `positions` rỗng.
- **`role`** của người gọi lấy từ `GET /group-family/:groupId`, không đọc header `x-user-role` (F5).
- **`status`** thành viên là `"ACTIVE"` hoặc `"UNKNOWN"` (soft tag, không xoá thành viên).
- **Thành viên không có `localId`** trong payload đọc (F1). `clientRef` chỉ dùng ở đường ghi.
- **Pin = snapshot semantics (Q14):** khi pin, backend phải **lưu và trả `photoId` tại thời điểm pin** trên node thành viên (`ITreeMember.photoId`). Node ảnh là snapshot lúc pin — sau đó nếu ảnh người dùng thay đổi, node vẫn giữ `photoId` cũ. Frontend không đọc avatar sống của user. Endpoint self-pin `PATCH /api/group-family/:groupId/pin` body `{ memberId, photoId }` chỉ cho phép pin node của chính caller (403 nếu khác). `PATCH /api/family/:groupId/members/:memberId/photo` body `{ photoId }` là gán tay, yêu cầu EDITOR/OWNER (VIEWER → 403), immediate (không dirty-set).