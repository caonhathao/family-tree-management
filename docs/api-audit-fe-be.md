# API Audit: Frontend wants vs Backend provides

Chi liet ke cac API ma FE goi (theo `project/frontend/src/lib/api/api-client.lib.ts`) ma BE hien **khong co** hoac **khac path/method**. Cac API khop nhau da loai bo.

## 1. Auth

| FE endpoint | Method | BE status |
|---|---|---|
| `/auth/forgot-password` | POST | Thieu |

## 2. Family

| FE endpoint | Method | FE gui / FE can nhan | BE status |
|---|---|---|---|
| `/family/:groupId` | GET / PUT | Da co (getFamily/updateFamily) — khong nam audit | OK |
| `/family/:groupId/members` | GET | Query `?q=` (searchMembers). FE can tra ve `ITreeMember[]` (id, name, fullName, birthDate, gender, phone, email, photoUrl, generation, position...) | Thieu (searchMembers) |
| `/family/:groupId/changes` | POST | Body `{ familyId, baseGeneration, operations[] }`. `operations` la ChangeOperation union: `MEMBER_CREATE` (clientRef + data member), `MEMBER_UPDATE` (id + partial member), `RELATION_CREATE` (clientRef, fromId, toId, kind), `RELATION_DELETE` (id), `LAYOUT_SAVE` (positions[]). FE can nhan `{ generation, idMap?: Record<string,string>, tree?: FamilyRead }` de map clientRef -> server id va render lai tree. Xung dot generation tra 409 voi `currentGeneration` | Thieu (applyChanges) |
| `/family/:groupId/members/:memberId/photo` | PATCH | Body `{ photoId }`. FE can `{ memberId, photoId }` de gan avatar cho member | Thieu (assignPhoto) |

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
