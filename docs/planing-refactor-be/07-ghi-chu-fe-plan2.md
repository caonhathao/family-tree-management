# 07 — Ghi chú cho backend khi Frontend Plan 2 (Core Tree) chạy mock-first

> Ngày: 2026-11-14. Nguồn: FE Plan 1 đã xong (`refactor/optimize` @ `0828967`, mock-first qua `src/mocks/wireframe/`), FE Plan 2 = **Core Tree Flow** (s07–s08 + đường ghi batch).
> File này trả lời một câu: **khi FE tắt mock đổi sang backend thật, backend phải có gì — và chính xác theo hình nào.**
> Mọi giả định dưới đây FE đã mã hóa thành mock + test + bảng hợp đồng trong `docs/contracts/` (thư mục `contracts` nằm ở **gốc repo** `wireframe-redesign/`, cạnh `docs/plans/`; gồm `auth.md`, `invite.md`, `group.md`, sau Plan 2 thêm `family.md`). Hợp đồng FE ghi gì, backend sửa đó — sai một field là FE bounce, không phải sửa FE.

---

## 1. Đường đọc — FE Plan 2 dùng 2 endpoint, không dùng `sync-data`

| Endpoint | FE giả định | Ghi chú cho backend |
|---|---|---|
| `GET /group-family/:groupId` | `data.group = { id, name, role }` với **`role` = vai trò của người đang gọi** (`OWNER/EDITOR/VIEWER`) | `role` PHẢI có trong response. FE **không** đọc `x-user-role` header, **không** đọc `isLeader` (D7, F5). Bản `GroupDetail` hiện tại chưa có field này ở mức group. |
| `GET /family/:groupId` | `data = { id, groupId, members[], relationships[], generation, positions[] }` | `generation` = số phiên bản dữ liệu (D10), **không phải thế hệ**. `positions` PHẢI có trong đọc — nghiệm thu "F5 → về bố cục server" chỉ đúng nếu read trả layout đã lưu; server auto-arrange khi chưa từng LAYOUT_SAVE. Nguồn sự thật `generation` là server, BFS; node trong chu trình → `generation = 0` + cảnh báo, không throw. |
| ~~`POST /family/sync-data/:groupId`~~ | **FE không còn gọi** | Đường ghi cũ (thay cả cây) gỡ khỏi FE từ Plan 2. Backend hạ ở phase 2 (theo `04` của FE — cổng phát hành đã checklist). |

⚠️ `sync-data` đang là đường đọc fallback trong code cũ (`fe/03`). FE Plan 2 chỉ dùng 2 endpoint trên. Nếu backend trả shape khác `docs/contracts/family.md` → báo FE trước khi deploy, không âm thầm đổi.

## 2. Đường ghi — `POST /family/:groupId/changes` (D6, đã chốt, **chưa code**)

Đây là hạng mục **chặn toàn bộ验收 của Plan 2 ở real mode**. Body/response FE mock đúng spec:

```jsonc
// request
{
  "groupId": "...", "familyId": "...",
  "baseGeneration": 12,                 // = generation lúc client đọc cây (If-Match tinh thần batch)
  "operations": [                        // dirty set, KHÔNG gửi cả cây
    { "type": "MEMBER_CREATE", "clientRef": "tmp-1", "data": { ... } },
    { "type": "MEMBER_UPDATE", "id": "m_1", "data": { ... } },
    { "type": "MEMBER_DELETE", "id": "m_1" },
    { "type": "RELATION_CREATE", "fromId": "...", "toId": "...", "kind": "PARENT" }, // 1 chiều (D9)
    { "type": "LAYOUT_SAVE", "positions": [ { "memberId": "...", "x": 0, "y": 0 } ] } // [] = server tự sắp
  ]
}
// success response — FE VẼ LẠI CÂY TỪ ĐÂY, không dùng dữ liệu vừa gửi
{
  "code": 200,
  "data": {
    "generation": 13,
    "idMap": { "tmp-1": "m_42" },       // clientRef → id thật (BẤT BIẾN F1: localId không được lẫn vào payload)
    "tree": { "members": [], "relationships": [], "positions": [] }
  }
}
// conflict — 2 EDITOR cùng lưu
{
  "success": false, "code": 409,
  "message": "Dữ liệu đã bị thay đổi",
  "data": { "currentGeneration": 14 },  // FE cần đúng field này để mở hộp thoại xung đột
  "errors": { "generation": ["STALE_GENERATION"] }
}
```

Ràng buộc backend phía này (đều đã chốt, nhắc lại vì FE mock theo):
- **Mọi operation bump `generation` + ghi `ActivityLog` trong cùng `$transaction`** (I4/I5) — kể cả `LAYOUT_SAVE`, không ngoại lệ.
- `MEMBER_DELETE` **không còn trong UI** (quyết định user 2026-11-14, thay cho bản cũ): thành viên không bị xóa — tag `status: "UNKNOWN"` qua `MEMBER_UPDATE`, node giữ nguyên quan hệ, FE có "lớp ẩn" để soi. Action mới: **`MEMBER_TAG`/`MEMBER_UNTAG`** (hoặc field `status` — backend chọn, miễn bump `generation` + `ActivityLog`, cần ACTION_TYPE mới trong danh sách 15 cái của D12). Soft-delete DB (D12) chỉ còn dùng cho **media** (thùng rác ảnh 30 ngày, Plan 3).
- `clientRef` chỉ được server đọc để map id, **không lưu, không echoed** trong `tree` trả về.
- Payload **không bao giờ chứa**: `generation` thừa trong operation, quan hệ chiều ngược (D9), `localId` (F1). FE chặn bằng test; backend chặn thêm bằng whitelist DTO cho chắc.

## 3. Ảnh node — pin snapshot (Q14/D16)

- Payload pin mang `pinnedMemberId` **+ `photoId` chụp tại thời điểm pin**. Server **không đọc động avatar lúc render** — nếu backend tự join `userProfile.avatar` khi trả cây thì sai thiết kế, avatar đổi sẽ đổi node trong cây người khác (验收 stage 2: "A đổi avatar → node vẫn là X").
- Gửi tay `pinnedMemberId` của tài khoản khác → **403**.
- Đường gán tay ảnh cho node (quyền `edit`) là endpoint **khác** với đường pin — 2 bộ quyền (D15). FE Plan 2 mock cả 2; backend chưa có endpoint gán tay → nằm ở phase 3 bước 3.4 (`03` §4).

## 4. Vai trò trong cây (FE bỏ hết nguồn cũ)

| FE cần | Endpoint | Trạng thái backend |
|---|---|---|
| Đổi vai trò EDITOR↔VIEWER (nút *Đổi vai trò* của `s07` — FE nối lại, backend **chặn chọn OWNER**) | `PATCH /group-member/:id/role` (hiện có, FE đang gọi sai chỗ) | Cần xác nhận: trả 400 khi `role=OWNER`, không cho EDITOR đổi vai trò. |
| Chuyển quyền sở hữu (dialog 1 bước chọn người nhận) | `PATCH /group-family/:groupId/transfer-ownership` (`03` §2, D8) | **Chưa code.** `memberId` bắt buộc. Người nhận kế thừa EDITOR (fallback VIEWER); người gửi **còn EDITOR, không bị kick**. |
| VIEWER bị chặn ghi ở tầng service, không phải ẩn nút | `assertCan` (D13) | FE ẩn UI, backend vẫn phải 403 khi gọi tay — 验收 FE gate có dòng "gọi tay endpoint vẫn 403". |

## 5. Việc FE Plan 2 KHÔNG đòi backend (khỏi chờ)

- Màn hình tab phụ (lịch sử/thùng rác/album/sự kiện/share/import-export) = **Plan 3**; account/security = **Plan 4**.
- `API_PREFIX` `/api` → `/api/v1`: **không đổi trong Plan 2**. Đổi cùng nhịp deploy backend (Plan 5 — backend swap). FE đã cô lập vào `API_PREFIX` một chỗ (F3).
- 6 mục audit còn treo từ Plan 1 nằm trong `docs/contracts/*.md` FE (me shape, register `data.group`, 409 group-create, role whitelist khi tạo nhóm, GET invite/:token, forgot-password **API mới chưa tồn tại** — D11).

## 6. Thứ tự ưu tiên cho backend (góc nhìn FE)

1. **`POST /family/:groupId/changes`** — một mình nó chặn real-mode của Plan 2; mọi thứ khác FE chịu được bằng mock.
2. `generation` trong `GET /family/:groupId` (đọc được số hiện tại thì 409 mới có nghĩa).
3. `role` của người gọi trong `GET /group-family/:groupId`.
4. `transfer-ownership` + xác nhận `PATCH role` chặn OWNER.
5. Pin snapshot (`photoId` trong payload member) — nhỏ, độc lập.

> Feedback loop: backend sửa xong mục nào → tick vào bảng trong `project/frontend/docs/contracts/family.md` → FE đổi mock adapter sang endpoint thật theo từng mục (Plan 5), test hợp đồng đã pin sẵn shape.
