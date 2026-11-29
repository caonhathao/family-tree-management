/* eslint-disable @typescript-eslint/no-explicit-any */
import { API_PREFIX } from "@/lib/api/api-client.lib";
import { registerMock } from "./registry";
import { mockDb, mockUserIdFromToken, nextId } from "./db";
import { layoutTree } from "@/lib/family/derive";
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
      const members = (tree.members ?? []).map((m: any) => ({
        ...m,
        generation: m.generation ?? tree.generation ?? 1,
        position: (tree.positions ?? {})[m.id] ?? m.position ?? null,
        mediaId: m.mediaId ?? null,
      }));
      return {
        success: true,
        code: 200,
        message: "OK",
        data: {
          id: `fam_${groupId}`,
          groupId,
          members,
          nodes: members,
          relationships: tree.relationships,
          generation: tree.generation,
          positions: tree.positions,
          media: mockDb.media,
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
      const members = (
        q
          ? tree.members.filter((m: any) =>
              m.fullName.toLowerCase().includes(q),
            )
          : tree.members
      ).map((m: any) => ({
        ...m,
        generation: m.generation ?? tree.generation ?? 1,
        position: (tree.positions ?? {})[m.id] ?? m.position ?? null,
        mediaId: m.mediaId ?? null,
      }));
      return {
        success: true,
        code: 200,
        message: "OK",
        data: members,
      };
    },
  );

  // PATCH /api/family/:groupId/members/:memberId/media
  registerMock(
    "PATCH",
    `${API_PREFIX}/family/:groupId/members/:memberId/media`,
    (ctx: MockRequestCtx) => {
      const groupId = ctx.params.groupId;
      const memberId = ctx.params.memberId;
      const group = mockDb.groups.find((g) => g.id === groupId);
      if (!group) {
        return {
          success: false,
          code: 404,
          message: "Nhóm không tồn tại",
          data: null,
        };
      }
      const caller = resolveUserId(ctx);
      if (!caller) {
        return {
          success: false,
          code: 403,
          message: "Không có quyền",
          data: null,
        };
      }
      const isOwner = group.ownerId === caller;
      const memberRole = group.members?.[caller];
      const role = isOwner ? "OWNER" : memberRole;
      if (role !== "OWNER" && role !== "EDITOR") {
        return {
          success: false,
          code: 403,
          message: "Không có quyền",
          data: null,
        };
      }
      const tree = mockDb.families[groupId];
      const body = (ctx.body ?? {}) as { mediaId?: string };
      if (tree) {
        const member = tree.members.find((m: any) => m.id === memberId);
        if (member) {
          (member as any).mediaId = body.mediaId;
        }
      }
      return {
        success: true,
        code: 200,
        message: "OK",
        data: { memberId, mediaId: body.mediaId },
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
      const groupMembers = mockDb.groupMembers
        .filter((gm) => gm.groupId === groupId)
        .map((gm) => ({
          membershipId: gm.membershipId,
          userId: gm.userId,
          name: gm.name,
          role: gm.role,
          pinnedMemberId: gm.pinnedMemberId ?? null,
        }));

      return {
        success: true,
        code: 200,
        message: "OK",
        data: {
          id: group.id,
          name: group.name,
          description: "Nhóm gia đình",
          ownerId: group.ownerId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          role,
          groupMembers,
        },
      };
    },
  );

  // POST /api/family/:groupId/changes
  registerMock(
    "POST",
    `${API_PREFIX}/family/:groupId/changes`,
    (ctx: MockRequestCtx) => {
      const groupId = ctx.params.groupId;
      let tree = mockDb.families[groupId];
      if (!tree) {
        tree = emptyTree();
        mockDb.families[groupId] = tree;
      }

      const body = (ctx.body ?? {}) as {
        familyId?: string;
        baseGeneration?: number;
        operations?: any[];
      };

      if (body.baseGeneration !== tree.generation) {
        return {
          success: false,
          code: 409,
          message: "STALE_GENERATION",
          data: { currentGeneration: tree.generation },
          errors: { generation: ["STALE_GENERATION"] },
        };
      }

      const ops = Array.isArray(body.operations) ? body.operations : [];
      const idMap: Record<string, string> = {};

      for (const op of ops) {
        if (!op || typeof op !== "object") continue;
        switch (op.type) {
          case "MEMBER_CREATE": {
            const clientRef = String(op.clientRef ?? "");
            const newId = nextId("mem");
            if (clientRef) idMap[clientRef] = newId;
            const data = { ...(op.data ?? {}) };
            if (typeof data.parentId === "string" && idMap[data.parentId]) {
              data.parentId = idMap[data.parentId];
            }
            if (typeof data.spouseId === "string" && idMap[data.spouseId]) {
              data.spouseId = idMap[data.spouseId];
            }
            const member: any = {
              ...data,
              id: newId,
              status: data.status ?? "ACTIVE",
            };
            tree.members.push(member);
            break;
          }
          case "MEMBER_UPDATE": {
            let id = String(op.id ?? "");
            if (idMap[id]) id = idMap[id];
            const idx = tree.members.findIndex((m: any) => m.id === id);
            if (idx >= 0) {
              const data = { ...(op.data ?? {}) };
              delete data.id;
              delete data.clientRef;
              delete data.localId;
              delete data.generation;
              tree.members[idx] = {
                ...tree.members[idx],
                ...data,
                id: tree.members[idx].id,
              };
            }
            break;
          }
          case "RELATION_CREATE": {
            let fromId = String(op.fromId ?? "");
            let toId = String(op.toId ?? "");
            if (idMap[fromId]) fromId = idMap[fromId];
            if (idMap[toId]) toId = idMap[toId];
            const newRelId = nextId("rel");
            tree.relationships.push({
              id: newRelId,
              fromId,
              toId,
              kind: op.kind,
            });
            break;
          }
          case "RELATION_DELETE": {
            const id = String(op.id ?? "");
            tree.relationships = tree.relationships.filter(
              (r: any) => r.id !== id,
            );
            break;
          }
          case "LAYOUT_SAVE": {
            const positions = Array.isArray(op.positions) ? op.positions : [];
            if (positions.length === 0) {
              tree.positions = layoutTree(tree.members, tree.relationships);
            } else {
              const posMap: Record<string, { x: number; y: number }> = {
                ...(tree.positions ?? {}),
              };
              for (const p of positions) {
                let memberId = String(p?.memberId ?? "");
                if (idMap[memberId]) memberId = idMap[memberId];
                posMap[memberId] = {
                  x: Number(p?.x ?? 0),
                  y: Number(p?.y ?? 0),
                };
              }
              tree.positions = posMap;
            }
            break;
          }
          default:
            break;
        }
      }

      tree.generation += 1;

      const group = mockDb.groups.find((g) => g.id === groupId);
      const userId = resolveUserId(ctx);
      const isOwner = !!userId && group?.ownerId === userId;
      const memberRole = userId ? group?.members?.[userId] : undefined;
      const role = isOwner ? "OWNER" : (memberRole ?? "OWNER");
      const groupName = group?.name ?? "";

      return {
        success: true,
        code: 200,
        message: "OK",
        data: {
          generation: tree.generation,
          idMap,
          tree: {
            id: `fam_${groupId}`,
            groupId,
            members: (tree.members ?? []).map((m: any) => ({
              ...m,
              generation: m.generation ?? tree.generation ?? 1,
              position: (tree.positions ?? {})[m.id] ?? m.position ?? null,
              mediaId: m.mediaId ?? null,
            })),
            nodes: (tree.members ?? []).map((m: any) => ({
              ...m,
              generation: m.generation ?? tree.generation ?? 1,
              position: (tree.positions ?? {})[m.id] ?? m.position ?? null,
              mediaId: m.mediaId ?? null,
            })),
            relationships: tree.relationships,
            positions: tree.positions,
            generation: tree.generation,
            role,
            groupName,
          },
        },
      };
    },
  );
}

