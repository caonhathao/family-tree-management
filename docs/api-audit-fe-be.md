# API Audit: Frontend wants vs Backend provides

Muc dich: liet ke API FE goi ma BE chua co hoac khac path/method, kem muc dich su dung.

## 1. Auth
_(khong co API can build)_

## 2. Tree / Node

### 2.1 Tree
| FE endpoint | Method | Muc dich | BE tuong duong | BE status |
|---|---|---|---|---|
| `/tree/:groupId/changes` | POST | Dong bo thay doi cay (them/sua/xoa node, quan he, layout) | `POST /tree/sync-data/:groupId` | BE da co API sync; FE can align payload/endpoint |
| `/tree/:groupId` | PUT | Cap nhat thong tin cay | `PUT /tree/:groupId` | Da co |

Ghi chu: BE da doi prefix `family` -> `tree`. BE da co `POST /tree/sync-data/:groupId` (TreeController.syncFamilyData) va `PUT /tree/:groupId` (TreeController.updateFamilyInfo). FE da doi prefix sang `/tree`; phan con lai la FE can doi path/payload `applyChanges` sang API sync hien co.

### 2.2 Node (chuyen tu Tree)
| FE endpoint | Method | Muc dich | BE status |
|---|---|---|---|
| `/node/:groupId/members` | GET | Tim kiem node thanh vien trong cay | Chuyen sang Node module - can build |
| `/node/:groupId/members/:memberId/photo` | PATCH | Gan anh dai dien cho node | Chuyen sang Node module - can build |

#### Response FE mong muon

**`GET /node/:groupId/members?q=<q>`**

`data` la `ITreeMember[]`.

```ts
type NodeSearchItem = {
  id: string;
  treeId?: string;
  userId?: string | null;
  fullName: string;
  gender: string;
  status: "ACTIVE" | "UNKNOWN"; // bat buoc: UI loc/an node UNKNOWN
  dateOfBirth?: string;
  dateOfDeath?: string;
  isAlive?: boolean;
  biography?: string;
  avatarUrl?: string;
  mediaId?: string | null;
  generation?: number;
  position?: { x: number; y: number } | null;
  parentId?: string;
  spouseId?: string;
  createdAt?: string;
  updatedAt?: string;
};
```

Toi thieu UI dang dung: `id`, `fullName`, `status`. Cac field con lai de giu contract `ITreeMember` cho man tree.

**`PATCH /node/:groupId/members/:memberId/photo`**

Request body:

```ts
{ mediaId: string } // UUID cua media
```

`data` FE mong muon:

```ts
{
  memberId: string;
  mediaId: string;
  avatarUrl?: string | null;
}
```

FE chi can `memberId` + `mediaId` de cap nhat node; `avatarUrl` neu BE tra san de tranh goi them API media. Loi: `403` khi caller khong co quyen, `404` khi node/media khong ton tai.

## 3. Group Family / Members (transfer ownership)
_(BE da co `/group-family/:groupId/transfer-ownership`)_

## 4. User
_(FE không gọi `/users/:userId/change-email`; dùng `/auth/change-email`)_

## 5. Group Member
| FE endpoint | Method | Muc dich | BE tuong duong | BE status |
|---|---|---|---|---|
| `/group-member/:membershipId` | PATCH | Doi vai tro thanh vien trong group | `/member/:membershipId` (body: id, role) | Da align FE → `/member/:membershipId` |

## 6. Albums
_(BE da co `/albums` GET/POST, `/albums/:id` GET/DELETE)_

## 7. Media (former Photos)
_(BE da co `/media/*`; FE da align)_

## 8. Activity
_(BE da co `/activity/:id/:page/:limit`; FE da align)_

## 9. Trash
_(BE da co `/trash` (GET), `/media/:id/restore` (POST), `/media/:id/:target/permanent` (DELETE); FE da/duoc align tuong ung)_

## Tong ket
- Tree: BE da doi prefix `family` -> `tree`; `POST /tree/sync-data/:groupId` va `PUT /tree/:groupId` da co. FE da doi prefix sang `/tree`, can align tiep `applyChanges` sang API sync hien co.
- Node (chuyen tu Tree): can build `GET /node/:groupId/members` (search node) va `PATCH /node/:groupId/members/:memberId/photo` (update node image). Response FE mong muon ghi o muc 2.2.
- Các mục khác (Auth, GroupFamily transfer-ownership, Albums, Media, Activity, Trash, GroupMember, User) BE đã có hoặc FE đã align — không cần build thêm.
