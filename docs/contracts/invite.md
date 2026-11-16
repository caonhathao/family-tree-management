# Invite contract (wireframe mock)

Mock file: `src/mocks/wireframe/invite.mock.ts`

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| Invite info | s05-join | valid | GET | `/api/invite/:token` | Public | path `token` | `{ token, status: "valid", groupName, inviterName, role: "VIEWER", expiresAt, groupId }` | — | Existing (GET /invite/:token) |
| Invite info (expired/unknown) | s05-join-expired | expired stop | GET | `/api/invite/:token` | Public | path `token` | — | 404 `{ message: "Link mời không còn hiệu lực", errors: { token: ["INVITE_EXPIRED"] } }` | Existing |
| Join group by invite | s05-join | logged-in join | POST | `/api/group-family/join?token=<token>` | Cookie | query `token` | `{ id, groupId, memberId, role: "VIEWER" }` | 404 `errors.token: ["INVITE_EXPIRED"]` | Existing (POST /group-family/join) |
| Create invite | s17-profile | invite card | POST | `/api/invite` | Cookie (OWNER/EDITOR) | `{ groupId }` | `{ token, expiresAt, inviteUrl }` | 401 unauth, 403 VIEWER, 404 group not found | New (mock; backend returns `inviteLink` only) |

## Ghi chú

- **`role`**: role của thành viên vừa join (`"VIEWER"` cho link mời). Màn join hiển thị badge "Người xem" + "không sửa được cây" — đây là role cố định của luồng mời.