# Activity contract (wireframe mock)

Mock file: `src/mocks/wireframe/activity.mock.ts`

## Activity log

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| List activity | s09 | list | GET | `/api/groups/:groupId/activity` | Cookie (`mock.<id>`) | query `cursor` (optional), `limit` (default 20), `action`, `actionType`, `target`, `targetType`, `from`, `to` | `{ items: MockActivity[], nextCursor: string \| null }` | 403 viewer (backend) | Mock (Task 2) |

Aliases: `/api/group/:groupId/activity`, `/api/family/:groupId/activity`.

## Shapes

- `MockActivity`: `{ id, groupId, actorId, actorName, action, actionType, target, targetId, targetLabel, content, createdAt, cursor }` (targetType kept as compat alias)
- `cursor` is `"<createdAt>|<id>"` (keyset pagination, newest first).

## Notes

- Pagination is cursor-based (`createdAt + id`), not offset, to avoid duplicate/skip when new entries are inserted between pages.
- Filter by `action` (exact) and `targetType` (exact); optional `from`/`to` ISO date bounds on `createdAt`.
- 12 seed entries span actions and target types for `grp_demo`.
- VIEWER role must not read activity (backend enforces 403); mock does not gate by role.