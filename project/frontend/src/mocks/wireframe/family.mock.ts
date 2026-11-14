import { API_PREFIX } from "@/lib/api/api-client.lib";
import { registerMock } from "./registry";
import { mockDb, mockUserIdFromToken } from "./db";
import type { MockRequestCtx } from "./registry";

function resolveUserId(ctx: MockRequestCtx): string | null {
  const headers = ctx.headers ?? {};
  const direct =
    headers["x-user-id"] ?? headers["X-User-Id"] ?? headers["x-userid"];
  if (direct) return direct;

  const auth =
    headers.Authorization ?? headers.authorization ?? headers["x-access-token"];
  const fromAuth = mockUserIdFromToken(auth ?? null);
  if (fromAuth) return fromAuth;

  const queryToken =
    ctx.query.get("__mockToken") ??
    ctx.query.get("token") ??
    ctx.query.get("userId");
  const fromQuery = mockUserIdFromToken(
    queryToken
      ? queryToken.startsWith("mock.")
        ? queryToken
        : `mock.${queryToken}`
      : null,
  );
  if (fromQuery) return fromQuery;

  const body = (ctx.body ?? {}) as { userId?: string };
  if (body.userId) {
    const fromBody = mockUserIdFromToken(
      body.userId.startsWith("mock.") ? body.userId : `mock.${body.userId}`,
    );
    if (fromBody) return fromBody;
    if (mockDb.users.some((u) => u.id === body.userId)) return body.userId;
  }

  return null;
}

function emptyTree() {
  return {
    members: [],
    relationships: [],
    positions: {} as Record<string, { x: number; y: number }>,
    generation: 1,
  };
}

export function registerFamilyMocks(): void {
  // GET /api/family/:groupId
  registerMock(
    "GET",
    `${API_PREFIX}/family/:groupId`,
    (ctx: MockRequestCtx) => {
      const groupId = ctx.params.groupId;
      let tree = mockDb.families[groupId];
      if (!tree) {
        tree = emptyTree();
        mockDb.families[groupId] = tree;
      }
      return {
        success: true,
        code: 200,
        message: "OK",
        data: {
          id: `fam_${groupId}`,
          groupId,
          members: tree.members,
          relationships: tree.relationships,
          generation: tree.generation,
          positions: tree.positions,
        },
      };
    },
  );

  // GET /api/family/:groupId/members?q=
  registerMock(
    "GET",
    `${API_PREFIX}/family/:groupId/members`,
    (ctx: MockRequestCtx) => {
      const groupId = ctx.params.groupId;
      let tree = mockDb.families[groupId];
      if (!tree) {
        tree = emptyTree();
        mockDb.families[groupId] = tree;
      }
      const q = (ctx.query.get("q") ?? "").trim().toLowerCase();
      const members = q
        ? tree.members.filter((m) => m.fullName.toLowerCase().includes(q))
        : tree.members;
      return {
        success: true,
        code: 200,
        message: "OK",
        data: members,
      };
    },
  );

  // GET /api/group-family/:groupId
  registerMock(
    "GET",
    `${API_PREFIX}/group-family/:groupId`,
    (ctx: MockRequestCtx) => {
      const groupId = ctx.params.groupId;
      const group = mockDb.groups.find((g) => g.id === groupId);
      if (!group) {
        return {
          success: false,
          code: 404,
          message: "Nhóm không tồn tại",
          data: null,
        };
      }
      const userId = resolveUserId(ctx);
      const isOwner = !!userId && group.ownerId === userId;
      const memberRole = userId ? group.members?.[userId] : undefined;
      const role = isOwner ? "OWNER" : memberRole;
      if (!userId || !role) {
        return {
          success: false,
          code: 403,
          message: "Không có quyền truy cập nhóm",
          data: null,
        };
      }
      return {
        success: true,
        code: 200,
        message: "OK",
        data: {
          group: {
            id: group.id,
            name: group.name,
            role,
          },
        },
      };
    },
  );
}
