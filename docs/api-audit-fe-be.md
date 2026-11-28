# API Audit: Frontend wants vs Backend provides

Muc dich: liet ke API FE goi ma BE chua co hoac khac path/method, kem muc dich su dung.

## 1. Auth
_(khong co API can build)_

## 2. Tree
| FE endpoint | Method | Muc dich | BE status |
|---|---|---|---|
| `/tree/:groupId/members` | GET | Tim kiem node thanh vien trong cay | Thieu |
| `/tree/:groupId/changes` | POST | Dong bo thay doi cay (them/sua/xoa node, quan he, layout) | Thieu |
| `/tree/:groupId/members/:memberId/photo` | PATCH | Gan anh dai dien cho node | Thieu |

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
- BE chua co (can build): Tree — `/tree/:groupId/members` (GET), `/tree/:groupId/changes` (POST), `/tree/:groupId/members/:memberId/photo` (PATCH).
- Các mục khác (Auth, GroupFamily transfer-ownership, Albums, Media, Activity, Trash, GroupMember, User) BE đã có hoặc FE đã align — không cần build thêm.
