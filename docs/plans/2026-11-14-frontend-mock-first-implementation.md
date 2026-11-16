# Frontend Mock-First Implementation Plan

> **Status:** Wireframe layout source is complete/stable at `wireframes/` (last relevant commit: `61b2621 refactor(wireframes): unify sidebar, drop marketing copy`). Frontend implementation can start with **mock data first**, then backend audits or creates APIs from the response contracts recorded here.

## Goal

Implement the frontend refactor from the approved wireframe flows using local mock data before backend endpoints are finalized.

Every frontend screen, action, and state transition must record its **valid response contract**: method, URL, request shape, success response shape, error response shape, status codes, and permission expectations. Those notes become the backend audit checklist for:

1. reusing existing APIs,
2. adjusting existing APIs,
3. creating missing APIs,
4. keeping the response envelope consistent with `docs/api-response-flow.md`.

## Non-Negotiable Rules

1. **Frontend first, mock first.**
   - UI implementation must not block on missing backend APIs.
   - Missing endpoints get mock adapters first, then recorded contracts for backend.

2. **All valid responses must be documented.**
   - A feature is not implementation-ready until its expected request/response contract is written in this folder.
   - "Valid response" means the exact shape the frontend will accept and render.

3. **Backend uses these notes to audit/create APIs.**
   - Backend should not invent a different success/error shape without updating this document.
   - Any mismatch between mock contract and real API must be resolved before integration.

4. **Keep endpoint references centralized.**
   - Frontend endpoint URLs stay in `project/frontend/src/lib/api/api-client.lib.ts`.
   - Requests go through `project/frontend/src/lib/api/http.client.ts`.

5. **Response envelope stays standard.**
   - Successful backend responses use `{ success, code, message, data }`.
   - Paginated/cursor/meta responses follow `docs/api-response-flow.md`.
   - Error responses must preserve `errors` when field validation matters.

## Target Wireframe Scope

Frontend should follow the 22 wireframe screens in `wireframes/README.md` and product decisions in `wireframes/PLAN.md`.

Primary flows:

| Flow | Wireframe entries |
|---|---|
| Guest | `s01-landing`, `s02-register`, `s03-login`, `s04-forgot*`, `s05-join*` |
| Owner | `s06-create*`, `s07-tree`, `s08-member-form`, `s09-save-conflict`, `s10-activity`, `s11-trash`, `s12-albums`, `s13-events`, `s14-share-manage`, `s16-import-export`, `s17-profile` |
| Editor | `s07-tree`, `s08-member-form`, `s09-save-conflict`, `s10-activity`, `s12-albums`, `s13-events`, `s16-import-export` |
| Viewer | `s05-join`, `s07-tree`, `s12-albums`, `s15-share-readonly` |

## Mock Architecture

Recommended mock seam:

```txt
project/frontend/src/
  mocks/
    wireframe/
      index.ts
      auth.mock.ts
      group.mock.ts
      member.mock.ts
      activity.mock.ts
      media.mock.ts
      events.mock.ts
      share.mock.ts
      profile.mock.ts
```

Rules:

- Mock data lives outside page components.
- Page code calls service/api adapters, not raw mock objects.
- A single feature flag or environment switch can move each domain from mock to real API.
- Mock response shapes must match the contract tables below exactly.

Suggested flag pattern:

```ts
const USE_WIREFRAME_MOCKS = process.env.NEXT_PUBLIC_WIREFRAME_MOCKS === "1";
```

For server-side only adapters, prefer a non-public flag if response secrecy matters:

```ts
const WIREFRAME_MOCK_MODE = process.env.FEATURE_WIREFRAME_MOCKS === "1";
```

## Contract Documentation Template

For every feature, create or update a table in this folder:

| Field | Required value |
|---|---|
| Feature | Screen/action name |
| Wireframe | File(s) |
| Frontend state | Loading / success / empty / error / conflict |
| Method | `GET`, `POST`, `PATCH`, `PUT`, `DELETE` |
| URL | `/api/...` |
| Auth | Public / cookie / role requirement |
| Request body/query | Exact frontend payload |
| 200 success `data` | Exact frontend-consumed shape |
| 201/204 behavior | If different from default |
| Error codes | `400`, `401`, `403`, `404`, `409`, `500` |
| Mock file | `src/mocks/wireframe/...` |
| Backend status | Existing / needs audit / needs new API |

## Initial API Contract Notes

These are the first implementation contracts. They are frontend-facing and intentionally strict: if the mock uses a field, the backend must provide it or the frontend must explicitly stop depending on it.

### Auth and Account

| Feature | Wireframe | Method | URL | Notes |
|---|---|---|---|---|
| Register without token | `s02-register` | `POST` | `/api/auth/register` | Existing endpoint. Mock success returns created user summary only. |
| Login | `s03-login` | `POST` | `/api/auth/login-base` | Existing endpoint. Frontend relies on httpOnly cookies set by backend. |
| Google login | `s03-login` | `POST` | `/api/auth/login-google` | Existing endpoint. Keep OAuth response compatible with cookie-setting flow. |
| Current user | all protected screens | `GET` | `/api/auth/me` | Existing endpoint. Must include role/group context if used by RBAC UI. |
| Forgot password request | `s04-forgot` | `POST` | Needs audit | Wireframe expects email delivery. Backend must confirm exact endpoint or create one. |
| Reset password | `s04-forgot-reset` | `POST` | `/api/auth/reset` | Existing endpoint. Add field-error contract for token invalid/expired. |
| Logout | app shell | `POST` | `/api/auth/logout` | Existing endpoint. Success may return null data. |
| Delete account | `s17-profile` | `DELETE` | `/api/auth/account` | Existing endpoint. Confirm password/typed confirmation behavior. |

Expected success shape for auth actions:

```json
{
  "success": true,
  "code": 200,
  "message": "Ok",
  "data": null
}
```

Expected validation error shape:

```json
{
  "success": false,
  "code": 400,
  "message": "Validation failed",
  "data": null,
  "errors": {
    "email": ["Email khong hop le"]
  }
}
```

### Join By Invite

| Feature | Wireframe | Method | URL | Notes |
|---|---|---|---|---|
| Get invite info | `s05-join` | `GET` | `/api/invite/:token` | Existing endpoint. Must distinguish valid/expired/nonexistent. |
| Join group | `s05-join` | `POST` | `/api/group-family/join?token=...` | Existing endpoint. Token is required in query or body consistently. |
| Expired/nonexistent stop | `s05-join-expired` | `GET` | `/api/invite/:token` | Frontend needs one stable error shape for expired/not-found. |

Mock valid invite response:

```json
{
  "success": true,
  "code": 200,
  "message": "Ok",
  "data": {
    "token": "inv_9c41f2",
    "status": "valid",
    "groupName": "Nh? h? Nguy?n - Tr?n",
    "inviterName": "Nguyễn Thanh Hải",
    "role": "VIEWER",
    "expiresAt": "2026-09-27T23:59:59.000Z"
  }
}
```

Expired/nonexistent response:

```json
{
  "success": false,
  "code": 404,
  "message": "Link moi khong ton tai hoac het han",
  "data": null,
  "errors": {
    "token": ["INVITE_EXPIRED"]
  }
}
```

### Create Family / Group

| Feature | Wireframe | Method | URL | Notes |
|---|---|---|---|---|
| Create group | `s06-create` | `POST` | `/api/group-family` | Existing endpoint. Wireframe no longer asks for tree name; group name is tree name. |
| Conflict: already has tree | `s06-create-conflict` | `POST` | `/api/group-family` | Must return `409` with existing group info. |
| Enter existing group | `s06-create-conflict` | `GET` | `/api/group-family/:groupId` | Existing endpoint. |

409 conflict mock:

```json
{
  "success": false,
  "code": 409,
  "message": "Tai khoan da co cay gia pho",
  "data": {
    "existingGroupId": "grp_123",
    "existingGroupName": "Nh? h? Nguy?n - Tr?n"
  },
  "errors": {
    "group": ["ONE_TREE_PER_ACCOUNT"]
  }
}
```

### Tree Screen

| Feature | Wireframe | Method | URL | Notes |
|---|---|---|---|---|
| Load group/tree | `s07-tree` | `GET` | `/api/group-family/:groupId` | Must include group meta and current user's role. |
| Load family data | `s07-tree` | `GET` or `POST` | `/api/family/:groupId` / `/api/family/sync-data/:groupId` | Needs audit: choose one canonical read path. |
| Save dirty set | `s07-tree` | `POST` | Needs new API | `docs/planing-refactor-fe` requires batch save by entity, not full-tree replace. |
| Arrange/layout save | `s07-tree` | `POST` | Needs new API | Save positions only after user sorts layout or explicitly saves. |
| Member search popup | `s07-tree` | `GET` | Needs audit/new API | Search people must be scoped to group and role. |

Required tree read response:

```json
{
  "success": true,
  "code": 200,
  "message": "Ok",
  "data": {
    "group": {
      "id": "grp_123",
      "name": "Nh? h? Nguy?n - Tr?n",
      "role": "OWNER"
    },
    "family": {
      "id": "fam_123",
      "groupId": "grp_123",
      "members": [],
      "relationships": [],
      "generation": 12
    }
  }
}
```

Batch save request:

```json
{
  "groupId": "grp_123",
  "familyId": "fam_123",
  "baseGeneration": 12,
  "members": {
    "create": [],
    "update": [],
    "delete": []
  },
  "relationships": {
    "create": [],
    "update": [],
    "delete": []
  },
  "layout": {
    "positions": []
  }
}
```

Batch save success response must return:

```json
{
  "success": true,
  "code": 200,
  "message": "Saved",
  "data": {
    "generation": 13,
    "savedMemberIds": [],
    "savedRelationshipIds": []
  }
}
```

Batch save conflict:

```json
{
  "success": false,
  "code": 409,
  "message": "Du lieu da bi thay doi",
  "data": {
    "currentGeneration": 14
  },
  "errors": {
    "generation": ["STALE_GENERATION"]
  }
}
```

### Member Form

| Feature | Wireframe | Method | URL | Notes |
|---|---|---|---|---|
| Add member | `s08-member-form` | Local dirty set | No direct API yet | First mock version should add to draft tree. |
| Edit member | `s08-member-form` | Local dirty set | No direct API yet | First mock version should update draft entity. |
| Delete member | `s08-member-form` | Local dirty set | Needs backend audit | Deletion may belong in batch save, not immediate API. |
| Upload/change avatar | `s08-member-form` | `POST` | Needs audit | Media ownership rules apply. |

### Activity

| Feature | Wireframe | Method | URL | Notes |
|---|---|---|---|---|
| Activity list | `s10-activity` | `GET` | Needs new API | Paginated or cursor list of tree changes. |

Expected list shape:

```json
{
  "success": true,
  "code": 200,
  "message": "Ok",
  "data": [],
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 0,
      "totalPages": 0
    }
  }
}
```

### Trash

| Feature | Wireframe | Method | URL | Notes |
|---|---|---|---|---|
| My media trash | `s11-trash` | `GET` | Needs new API | Only deleted media by current user, per wireframe rule. |
| Restore media | `s11-trash` | `PATCH` | Needs new API | Media owner or group owner only. |
| Permanent delete | `s11-trash` | `DELETE` | Needs audit | Must confirm whether hard delete is exposed to frontend. |

### Albums / Media

| Feature | Wireframe | Method | URL | Notes |
|---|---|---|---|---|
| Album list | `s12-albums` | `GET` | Needs audit | Existing blog/media endpoints are not family-album APIs. |
| Upload media | `s12-albums`, `s08-member-form` | `POST` | Needs new API | Should upload to Cloudinary through backend, never browser secret. |
| Pin media to member | `s12-albums`, `s07-tree` | `PATCH` | Existing `/api/group-family/:groupId/pin` | Audit whether this matches new media ownership model. |

### Events

| Feature | Wireframe | Method | URL | Notes |
|---|---|---|---|---|
| Event list | `s13-events` | `GET` | `/api/events` | Existing endpoint. Needs group scoping audit. |
| Create event | `s13-events` | `POST` | `/api/events` | Existing endpoint. |
| Update event | `s13-events` | `PATCH` | `/api/events/:eventId` | Existing endpoint. |
| Delete event | `s13-events` | `DELETE` | `/api/events/:eventId` | Existing endpoint. |
| Event instances | `s13-events` | `GET` | `/api/events/:eventId/instances` | Existing endpoint. |
| Cancel instance | `s13-events` | `PATCH` | `/api/events/:eventId/instances/:instanceId` | Existing endpoint. |

### Share Link

| Feature | Wireframe | Method | URL | Notes |
|---|---|---|---|---|
| Manage share link | `s14-share-manage` | `POST` | `/api/invite` | Existing invite API may double as share link; needs audit. |
| Read-only share view | `s15-share-readonly` | `GET` | Needs new API | Guest-readable shared tree snapshot without login, with expiration controls. |

Expected share snapshot:

```json
{
  "success": true,
  "code": 200,
  "message": "Ok",
  "data": {
    "shareToken": "shr_abc123",
    "groupName": "Nh? h? Nguy?n - Tr?n",
    "expiresAt": "2026-12-31T23:59:59.000Z",
    "members": [],
    "relationships": []
  }
}
```

### Import / Export

| Feature | Wireframe | Method | URL | Notes |
|---|---|---|---|---|
| Export tree | `s16-import-export` | `GET` | Needs new API | File download endpoint must bypass transform envelope. |
| Import preview | `s16-import-export` | `POST` | Needs new API | Returns parsed diff and validation errors before applying. |
| Apply import | `s16-import-export` | `POST` | Needs new API | Must be transactional and permission-gated. |

### Profile And Account

| Feature | Wireframe | Method | URL | Notes |
|---|---|---|---|---|
| Profile update | `s17-profile` | `PATCH` | `/api/users/:userId` | Existing endpoint. |
| Security change password | `s17-profile` | `POST` | `/api/auth/change-password` | Existing endpoint. |
| Link/unlink Google | `s17-profile` | `POST` | `/api/auth/link-google` / `/api/auth/unlink-provider` | Existing endpoints. |
| Delete account | `s17-profile` | `DELETE` | `/api/auth/account` | Existing endpoint. Typed confirmation must be frontend UX; backend must validate confirmation/password as needed. |

## Backend Audit Deliverables

Backend should produce one checklist item per row marked **Needs audit** or **Needs new API**.

For each API, document:

1. Route and HTTP method.
2. Request DTO/validator.
3. Response `data` type.
4. Error codes and messages.
5. Permission guard.
6. Database/model impact.
7. Prisma error mapping.
8. Postman collection update.

## Implementation Order

1. **Foundation**
   - Establish mock layer and contract registry.
   - Keep route names aligned with wireframes.

2. **Public/Guest Flow**
   - Landing, register, login, forgot, reset, join expired.

3. **Onboarding Flow**
   - Create group, create conflict, profile create path.

4. **Core Tree Flow**
   - Tree page, member form, draft dirty-set, save conflict modal.

5. **Secondary Tabs**
   - Activity, trash, albums, events, share, import/export.

6. **Account Flow**
   - Profile, security, auth providers, delete account.

7. **Backend Swap**
   - Replace mock adapters endpoint-by-endpoint using contract tables.

## Verification

Before any frontend PR is marked done:

1. Run from `project/frontend/`:
   - `pnpm lint`
   - `pnpm typecheck`
   - `pnpm test`
   - `pnpm build`

2. Verify every new feature has:
   - a mock or real API adapter,
   - a contract note in this folder,
   - no inline `/api/...` URL outside `api-client.lib.ts`.

3. For conflict/error screens, verify UI handles:
   - `400` field errors,
   - `401` redirect to login,
   - `403` permission hidden/disabled state,
   - `404` not-found stop state,
   - `409` conflict resolution state.

## Open Questions

1. Is forgot password request implemented through a dedicated endpoint or an auth module route not yet listed in `api-client.lib.ts`?
2. Is the tree read path `GET /api/family/:groupId` or `POST /api/family/sync-data/:groupId`?
3. Does invite cover both member joining and public share links, or should share links be a separate domain?
4. Should member/media deletion be immediate API calls or part of batch save?
5. What exact media ownership fields are required by the trash and album screens?