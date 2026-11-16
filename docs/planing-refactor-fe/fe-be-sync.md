# FE-BE Sync Plan (theo schema mới BE)

## Mục tiêu
Đồng bộ FE wireframe/mock-first với schema BE mới: Tree/Node, Group, GroupMember, User, Photo/Album, ActivityLog, Event, Invite, Auth.

## Subtasks
1. Tree/Node module: types, mocks, api-client, derive, actions.
2. Group module: group-family/group-member DTOs, role, ownerId, flat groupMembers.
3. User module: profile, avatar, auth providers/logs.
4. Auth module: forgot/reset/change password/email, delete account.
5. Photos/Albums module: Album/Photo/Trash shapes, assign photo.
6. Events module: Event/EventInstance shapes.
7. Activity module: cursor pagination, filters.
8. Invite module: create/get/join.
9. Contracts update: docs/contracts/* shapes.
10. Tests/gates: prettier, lint, typecheck, vitest.