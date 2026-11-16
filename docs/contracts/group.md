# Group contract (wireframe mock)

Mock file: `src/mocks/wireframe/group.mock.ts`

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| Create group | s06-create | success → redirect `/group?groupId=<id>` | POST | `/api/group-family` | Cookie `access_token` (Bearer `mock.<id>`) | `{ name, role }` | `{ id, name, role: "OWNER" }` | 409 `{ message: "Tài khoản đã có cây gia phả", data: { existingGroupId, existingGroupName }, errors: { group: ["ONE_TREE_PER_ACCOUNT"] } }` | Existing, needs conflict audit |

| Update member role | s07 | OWNER only | PATCH | `/api/group-member/:membershipId` | Cookie | body `{ role }` (`EDITOR`/`VIEWER`; `OWNER` → 400) | `{ membershipId, role }` | 400 `OWNER_NOT_ALLOWED`; 403 caller not OWNER | Mock (Task 7) |
| Transfer ownership | s07 | OWNER only | PATCH | `/api/group-family/:groupId/transfer-ownership` | Cookie | body `{ memberId }` | `{ groupId, ownerId }` | 403 caller not OWNER; 404 recipient missing | Mock (Task 7) |
| Pin member photo (self) | s07/s08 | member form | PATCH | `/api/group-family/:groupId/pin` | Cookie | body `{ memberId, photoId }` | `{ memberId, photoId }` | 403 caller not the owner of that member node (self-only); VIEWER allowed | Mock (Task 8) |

## Ghi chú

- **Request `role`**: frontend gửi kèm `role: "OWNER"` trong body `POST /api/group-family` (`ICreateGroupFamilyDto.role` = `MEMBER_ROLE.OWNER`). Đây là field **client chủ động gửi** — backend có thể bỏ qua và tự gán `OWNER` cho người tạo. Cần backend audit xác nhận body này được chấp nhận (nếu backend dùng `forbidNonWhitelisted` thì `role` sẽ bị reject → phải bỏ khỏi request).
- **Response `role`**: `data.role` (`"OWNER"`) là role của người gọi trong nhóm vừa tạo.
- **409 `ONE_TREE_PER_ACCOUNT`**: khi tài khoản đã có cây, backend trả `data.existingGroupId` + `data.existingGroupName` để frontend render màn conflict ("Bạn đã có một cây rồi") với đúng tên cây. Cần backend audit: hiện chưa rõ backend có trả 2 field này hay không.

## Group detail `groupMembers` shape (contract)

- **Canonical FE contract (source of truth until backend swap): FLAT** — mỗi phần tử:
  `{ membershipId, userId, name, role, pinnedMemberId }` (khớp `IGroupMemberEntry` trong `src/types/tree.types.ts` và `mockDb.groupMembers`).
- **Real backend hiện trả NESTED** — `group-family.service.ts` select `member.userProfile.{id,userId,fullName,avatar}` + `role` + cờ leadership (tên field camelCase dạng `is*Leader`) + `pinnedMemberId`, không có `membershipId`. Đây là mismatch cần backend audit; frontend không code-around, mock là source of truth trong wireframe mode.
- **Cờ leadership (F5 yêu cầu drop)**: backend vẫn emit 1 field leadership trong response. Frontend không đọc field này ở bất kỳ đâu (grep gate Plan 2: **0 hit trong `src/`**); cần backend audit để drop khỏi select/response.