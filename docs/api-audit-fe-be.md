# API Audit: Frontend wants vs Backend provides

Muc dich: liet ke API FE goi ma BE chua co hoac khac path/method, kem muc dich su dung.

## 1. Auth
| FE endpoint | Method | Muc dich | BE status |
|---|---|---|---|
| `/auth/forgot-password` | POST | Gui email reset mat khau | Thieu |

## 2. Tree
| FE endpoint | Method | Muc dich | BE status |
|---|---|---|---|
| `/tree/:groupId` | GET/PUT | Lay/cap nhat thong tin cay gia pha theo group | OK (BE: `/family/:groupId`) |
| `/tree/:groupId/members` | GET | Tim kiem node thanh vien trong cay | Thieu |
| `/tree/:groupId/changes` | POST | Dong bo thay doi cay (them/sua/xoa node, quan he, layout) | Thieu |
| `/tree/:groupId/members/:memberId/photo` | PATCH | Gan anh dai dien cho node | Thieu |

## 3. Group Family / Members (transfer ownership)
| FE endpoint | Method | Muc dich | BE tuong duong | BE status |
|---|---|---|---|---|
| `/group-family/:groupId/transfer-ownership` | PATCH | Chuyen quyen so huu group | `/members/leader/:groupId` (changeGroupMemberLeader) | Co the dung lai (khac path) |

## 4. User
| FE endpoint | Method | Muc dich | BE status |
|---|---|---|---|
| `/users/:userId/change-email` | POST | Doi email nguoi dung | Path mismatch |

## 5. Group Member
| FE endpoint | Method | Muc dich | BE status |
|---|---|---|---|
| `/group-member/:membershipId` | PATCH | Doi vai tro thanh vien trong group | Path mismatch |

## 6. Albums
| FE endpoint | Method | Muc dich | BE status |
|---|---|---|---|
| `/albums` | GET/POST | Liet ke/tao album anh | Thieu module |
| `/albums/:id` | GET/DELETE | Xem/xoa album | Thieu module |

## 7. Photos
| FE endpoint | Method | Muc dich | BE status |
|---|---|---|---|
| `/photos/upload` | POST | Tai anh len | Thieu module |
| `/photos/:id` | PATCH/DELETE | Sua/xoa anh | Thieu module |
| `/photos/:id/restore` | POST | Khoi phuc anh da xoa | Thieu module |
| `/photos/:id/permanent` | DELETE | Xoa vinh vien anh | Thieu module |
| `/photos/:id/assign` | PATCH | Gan anh vao node/member | Thieu module |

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
