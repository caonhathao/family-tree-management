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
| `/group-member/:membershipId` | PATCH | Doi vai tro thanh vien trong group | `/member/:groupId` (body: id, role) | Path mismatch |

## 6. Albums
_(BE da co `/albums` GET/POST, `/albums/:id` GET/DELETE)_

## 7. Media (former Photos)
| FE endpoint | Method | Muc dich | Tham so/Body (FE) | Tra ve (FE) |
|---|---|---|---|---|
| `/media/upload` | POST | Tai anh/video len | `IUploadPhotoDto`: groupId (req), albumId?, url/imageUrl?, takenAt?, locationName?, description? | `IPhotoDto` |
| `/media/:id` | PATCH | An/hien media | body `{ hidden: boolean }` | `IPhotoDto` |
| `/media/:id` | DELETE | Xoa mem media | path id | `IPhotoDto` |
| `/media/:id/restore` | POST | Khoi phuc media | path id | `IPhotoDto` |
| `/media/:id/permanent` | DELETE | Xoa vinh vien | path id | number |
| `/media/:id/assign` | PATCH | Gan media vao member | body `{ memberId }` | `{ photoId, memberId }` |

## 8. Activity
| FE endpoint | Method | Muc dich | BE status |
|---|---|---|---|
| `/groups/:groupId/activity` | GET | Lich su hoat dong cua group | Thieu module |

## 9. Trash
| FE endpoint | Method | Muc dich | BE status |
|---|---|---|---|
| `/groups/:groupId/trash` | GET | Danh sach anh da xoa | Thieu module |
| `/trash/:photoId` | DELETE | Xoa vinh vien anh trong trash | Thieu module |

## Tong ket
- Thieu module: Albums, Photos, Activity, Trash.
- Thieu endpoint le: Auth forgot-password; Tree members/changes/assignPhoto; GroupFamily transfer-ownership.
- Mismatch path: User change-email; GroupMember updateRole.
