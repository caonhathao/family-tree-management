# API Audit: Frontend wants vs Backend provides

Chỉ liệt kê các API mà FE gọi (theo `project/frontend/src/lib/api/api-client.lib.ts`) mà BE hiện **không có** hoặc **khác path/method**. Các API khớp nhau đã loại bỏ.

## 1. Auth

| FE endpoint | Method | BE status |
|---|---|---|
| `/auth/forgot-password` | POST | Thiếu |

## 2. Family

| FE endpoint | Method | BE status |
|---|---|---|
| `/family/:groupId/members` | GET | Thiếu (searchMembers) |
| `/family/:groupId/changes` | POST | Thiếu (applyChanges) |
| `/family/:groupId/members/:memberId/photo` | PATCH | Thiếu (assignPhoto) |

## 3. Group Family

| FE endpoint | Method | BE status |
|---|---|---|
| `/group-family/:groupId/transfer-ownership` | PATCH | Thiếu |

## 4. User

| FE endpoint | Method | BE status |
|---|---|---|
| `/users/:userId/change-email` | POST | Path mismatch — BE cung cấp `/auth/change-email` |

## 5. Group Member

| FE endpoint | Method | BE status |
|---|---|---|
| `/group-member/:membershipId` | PATCH | Path mismatch — BE cung cấp `/group-member/:groupId` |

## 6. Albums (toàn bộ module thiếu ở BE)

| FE endpoint | Method |
|---|---|
| `/albums` | GET / POST |
| `/albums/:id` | GET / DELETE |

## 7. Photos (toàn bộ module thiếu ở BE)

| FE endpoint | Method |
|---|---|
| `/photos/upload` | POST |
| `/photos/:id` | PATCH / DELETE |
| `/photos/:id/restore` | POST |
| `/photos/:id/permanent` | DELETE |
| `/photos/:id/assign` | PATCH |

## 8. Activity

| FE endpoint | Method |
|---|---|
| `/groups/:groupId/activity` | GET |

## 9. Trash

| FE endpoint | Method |
|---|---|
| `/groups/:groupId/trash` (và `/trash`) | GET |
| `/trash/:photoId` | DELETE |

## Tổng kết

- Thiếu hoàn toàn module: Albums, Photos, Activity, Trash.
- Thiếu endpoint lẻ: Auth forgot-password; Family members/changes/assignPhoto; GroupFamily transfer-ownership.
- Mismatch path: User change-email; GroupMember updateRole.
