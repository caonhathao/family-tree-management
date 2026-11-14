# Invite contract (wireframe mock)

Mock file: `src/mocks/wireframe/invite.mock.ts`

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| Invite info | s05-join | valid | GET | `/api/invite/:token` | Public | path `token` | `{ token, status: "valid", groupName, inviterName, role: "VIEWER", expiresAt, groupId }` | — | Existing (GET /invite/:token) |
| Invite info (expired/unknown) | s05-join-expired | expired stop | GET | `/api/invite/:token` | Public | path `token` | — | 404 `{ message: "Link mời không còn hiệu lực", errors: { token: ["INVITE_EXPIRED"] } }` | Existing |
| Join group by invite | s05-join | logged-in join | POST | `/api/group-family/join?token=<token>` | Cookie | query `token` | `{ id, groupId, memberId, role: "VIEWER", isLeader: false }` | 404 `errors.token: ["INVITE_EXPIRED"]` | Existing (POST /group-family/join) |

## Ghi chú

- **`isLeader` sẽ bị gỡ (F5)**: `isLeader` là field backend đã xoá khỏi response, nhưng vẫn xuất hiện trong DTO/response của join. Theo bất biến **F5** ("Không UI nào đọc field backend đã xoá"), frontend **không được đọc `isLeader`** — màn join chỉ dùng `groupId` + `role`. Field này sẽ bị gỡ khỏi DTO khi Plan 2 refactor response join/member.
- **`role`**: role của thành viên vừa join (`"VIEWER"` cho link mời). Màn join hiển thị badge "Người xem" + "không sửa được cây" — đây là role cố định của luồng mời, không đọc từ `isLeader`.