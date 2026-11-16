# Photos contract (wireframe mock)

Mock file: `src/mocks/wireframe/photos.mock.ts`

## Albums

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| List albums | s12 | grid | GET | `/api/albums` | Cookie (`mock.<id>`) | query `groupId` (optional, resolved from session if omitted) | `MockAlbum[]` | — | Mock (Task 1) |
| Get album | s12 | dialog | GET | `/api/albums/:id` | Cookie | path `id` | `{ ...album, photos: MockPhoto[] }` | 404 album missing | Mock (Task 1) |
| Create album | s12 | dialog | POST | `/api/albums` | Cookie | `{ groupId?, name, description? }` | `MockAlbum` | 400 missing groupId | Mock (Task 1) |
| Delete album | s12 | dialog | DELETE | `/api/albums/:id` | Cookie | path `id` | `null` (photos remain, unlinked) | 404 album missing | Mock (Task 1) |

## Photos

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| Upload photo | s12 | toast | POST | `/api/photos/upload` | Cookie | `{ groupId?, albumId?, url? }` | `MockPhoto` | 400 missing groupId | Mock (mock URL) |
| Hide/unhide photo | s12 | toggle | PATCH | `/api/photos/:id` | Cookie | `{ hidden?: boolean }` | `MockPhoto` | 404 photo missing | Mock (Task 1) |
| Soft-delete photo | s12 | trash | DELETE | `/api/photos/:id` | Cookie | path `id` | `MockPhoto` (deletedBy/deletedAt set) | 404 photo missing | Mock (Task 1) |
| Restore photo | s11 | restore | POST | `/api/photos/:id/restore` | Cookie | path `id` | `MockPhoto` | 404 photo missing | Mock (Task 1) |
| Permanent delete | s11 | delete | DELETE | `/api/photos/:id/permanent` | Cookie | path `id` | `null` | 404 photo missing | Mock (Task 1) |
| Assign photo to member | s12 | dialog | PATCH | `/api/photos/:id/assign` | Cookie | `{ memberId }` | `{ photoId, memberId }` | 400 missing memberId; 404 photo missing | Mock (Task 1) |

## Trash

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| List trash | s11 | list | GET | `/api/groups/:groupId/trash` (or `/api/trash`) | Cookie | query `deleter=me\|all` | `{ items: MockPhoto[], nextCursor }` | — | Mock (Task 3) |
| Permanent delete (trash) | s11 | delete | DELETE | `/api/trash/:photoId` | Cookie | path `photoId` | `null` | 404 photo missing | Mock (Task 3) |

## Shapes

- `MockAlbum`: `{ id, groupId, name, description?, createdBy, createdAt, photoIds[] }`
- `MockPhoto`: `{ id, groupId, albumId?, url, hidden, ownerId, deletedBy?, deletedAt?, pinnedMemberId? }`

## Notes

- Soft delete sets `deletedBy`/`deletedAt`; restore clears them. Permanent delete removes from `mockDb.photos`.
- Album delete keeps photos and unlinks them (`albumId` cleared).
- Assign sets `photo.pinnedMemberId` and the target tree member's `photoId` snapshot.
- Trash is derived from soft-deleted photos (no separate store).