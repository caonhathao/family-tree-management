# Group contract (wireframe mock)

Mock file: `src/mocks/wireframe/group.mock.ts`

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| Create group | s06-create | success → redirect `/group?groupId=<id>` | POST | `/api/group-family` | Cookie `access_token` (Bearer `mock.<id>`) | `{ name }` | `{ id, name, role: "OWNER" }` | 409 `{ message: "Tài khoản đã có cây gia phả", data: { existingGroupId, existingGroupName }, errors: { group: ["ONE_TREE_PER_ACCOUNT"] } }` | Existing, needs conflict audit |