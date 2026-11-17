# API Audit: Frontend wants vs Backend provides

Chi liet ke cac API ma FE goi (theo `project/frontend/src/lib/api/api-client.lib.ts`) ma BE hien **khong co** hoac **khac path/method**. Cac API khop nhau da loai bo.

## 1. Auth

| FE endpoint | Method | BE status |
|---|---|---|
| `/auth/forgot-password` | POST | Thieu |

## 2. Tree (family tree) — FE dung `tree`/`node`, BE hien tai van `family`

| FE endpoint (desired) | Method | FE gui / FE can nhan | BE status |
|---|---|---|---|
| `/tree/:groupId` | GET / PUT | Da co (getFamily/updateFamily) — khong nam audit | OK (BE: `/family/:groupId`) |
| `/tree/:groupId/members` | GET | Query `?q=` (searchMembers). FE can tra ve node list `ITreeMember[]` | Thieu (BE: `/family/:groupId/members`) |
| `/tree/:groupId/changes` | POST | Body `{ familyId/treeId, baseGeneration, operations[] }` (MEMBER_CREATE/UPDATE, RELATION_CREATE/DELETE, LAYOUT_SAVE). FE can nhan `{ generation, idMap?, tree? }` | Thieu (BE: `/family/:groupId/changes`) |
| `/tree/:groupId/members/:memberId/photo` (hoac `/node/:nodeId/photo`) | PATCH | Body `{ photoId }`. FE can `{ nodeId, photoId }` de gan avatar cho node | Thieu (BE: `/family/:groupId/members/:memberId/photo`) |

## 3. Group Family

| FE endpoint | Method | FE gui / FE can nhan | BE status |
|---|---|---|---|
| `/group-family/:groupId/transfer-ownership` | PATCH | Body `{ newOwnerId }`. FE can `{ groupId, newOwnerId }` de chuyen quyen so huu | Thieu (transfer-ownership) |

## 4. User

| FE endpoint | Method | FE gui / FE can nhan | BE status |
|---|---|---|---|
| `/users/:userId/change-email` | POST | Body `{ newEmail }`. FE can `{ userId, email }` (hoac message success). Mismatch path — BE cung cap `/auth/change-email` | Path mismatch |

## 5. Group Member

| FE endpoint | Method | FE gui / FE can nhan | BE status |
|---|---|---|---|
| `/group-member/:membershipId` | PATCH | Body `{ role }` (`EDITOR`/`VIEWER`; khong cho `OWNER`). FE can `{ membershipId, role }`. Mismatch path — BE cung cap `/group-member/:groupId` | Path mismatch |" oldString">
## 3. Group Family

| FE endpoint | Method | BE status |
|---|---|---|
| `/group-family/:groupId/transfer-ownership` | PATCH | Thieu |

## 4. User

| FE endpoint | Method | BE status |
|---|---|---|
| `/users/:userId/change-email` | POST | Path mismatch — BE cung cap `/auth/change-email` |

## 5. Group Member

| FE endpoint | Method | BE status |
|---|---|---|
| `/group-member/:membershipId` | PATCH | Path mismatch — BE cung cap `/group-member/:groupId` |

| FE endpoint | Method | BE status |
|---|---|---|
| `/group-family/:groupId/transfer-ownership` | PATCH | Thieu |

## 4. User

| FE endpoint | Method | BE status |
|---|---|---|
| `/users/:userId/change-email` | POST | Path mismatch — BE cung cap `/auth/change-email` |

## 5. Group Member

| FE endpoint | Method | BE status |
|---|---|---|
| `/group-member/:membershipId` | PATCH | Path mismatch — BE cung cap `/group-member/:groupId` |

## 6. Albums (toan bo module thieu o BE)

| FE endpoint | Method |
|---|---|
| `/albums` | GET / POST |
| `/albums/:id` | GET / DELETE |

## 7. Photos (toan bo module thieu o BE)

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
| `/groups/:groupId/trash` (va `/trash`) | GET |
| `/trash/:photoId` | DELETE |

## Tong ket

- Thieu hoan toan module: Albums, Photos, Activity, Trash.
- Thieu endpoint le: Auth forgot-password; Family members/changes/assignPhoto; GroupFamily transfer-ownership.
- Mismatch path: User change-email; GroupMember updateRole.
