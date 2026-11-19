import { API_PREFIX } from "@/lib/api/api-client.lib";
import { registerMock } from "./registry";
import { mockDb, nextId, mockUserIdFromToken } from "./db";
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

export function registerGroupMocks(): void {
  registerMock("POST", `${API_PREFIX}/group-family`, (ctx: MockRequestCtx) => {
    const body = (ctx.body ?? {}) as { name?: string };
    const name = body.name ?? "";

    const userId = resolveUserId(ctx) ?? mockDb.users[0]?.id ?? null;
    const user = userId ? mockDb.users.find((u) => u.id === userId) : null;

    if (user?.groupId) {
      const existing = mockDb.groups.find((g) => g.id === user.groupId);
      return {
        success: false,
        code: 409,
        message: "Tài khoản đã có cây gia phả",
        data: {
          existingGroupId: user.groupId,
          existingGroupName: existing?.name ?? "",
        },
        errors: { group: ["ONE_TREE_PER_ACCOUNT"] },
      };
    }

    const id = nextId("grp");
    const group = {
      id,
      name,
      ownerId: userId ?? "",
      members: userId ? { [userId]: "OWNER" as const } : {},
    };
    mockDb.groups.push(group);

    if (userId) {
      mockDb.groupMembers.push({
        membershipId: nextId("mem"),
        userId,
        name: user?.fullName ?? "",
        role: "OWNER",
        groupId: id,
        pinnedMemberId: null,
      });
    }

    if (user) {
      user.groupId = id;
    }

    return {
      success: true,
      code: 200,
      message: "OK",
      data: { id, name, role: "OWNER" },
    };
  });

  // PATCH /api/group-member/:membershipId  (change role)
  registerMock(
    "PATCH",
    `${API_PREFIX}/group-member/:membershipId`,
    (ctx: MockRequestCtx) => {
      const membershipId = ctx.params.membershipId;
      const gm = mockDb.groupMembers.find(
        (m) => m.membershipId === membershipId,
      );
      if (!gm) {
        return {
          success: false,
          code: 404,
          message: "Thành viên không tồn tại",
          data: null,
        };
      }
      const group = mockDb.groups.find((g) => g.id === gm.groupId);
      if (!group) {
        return {
          success: false,
          code: 404,
          message: "Nhóm không tồn tại",
          data: null,
        };
      }
      const caller = resolveUserId(ctx);
      if (!caller || group.ownerId !== caller) {
        return {
          success: false,
          code: 403,
          message: "Không có quyền",
          data: null,
        };
      }
      const body = (ctx.body ?? {}) as { role?: string };
      const role = body.role as "OWNER" | "EDITOR" | "VIEWER" | undefined;
      if (role === "OWNER") {
        return {
          success: false,
          code: 400,
          message: "Không thể gán vai trò Chủ sở hữu",
          data: null,
          errors: { role: ["OWNER_NOT_ALLOWED"] },
        };
      }
      if (role !== "EDITOR" && role !== "VIEWER") {
        return {
          success: false,
          code: 400,
          message: "Vai trò không hợp lệ",
          data: null,
        };
      }
      gm.role = role;
      group.members[gm.userId] = role;
      return {
        success: true,
        code: 200,
        message: "OK",
        data: { membershipId, role },
      };
    },
  );

  // PATCH /api/group-family/:groupId/pin
  registerMock(
    "PATCH",
    `${API_PREFIX}/group-family/:groupId/pin`,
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
      const caller = resolveUserId(ctx);
      if (!caller) {
        return {
          success: false,
          code: 403,
          message: "Không có quyền",
          data: null,
        };
      }
      const callerGm = mockDb.groupMembers.find(
        (gm) => gm.groupId === groupId && gm.userId === caller,
      );
      const body = (ctx.body ?? {}) as { memberId?: string; mediaId?: string };
      const memberId = body.memberId;
      const mediaId = body.mediaId;
      // self-only: caller may only pin their own linked member node
      if (
        !callerGm ||
        !callerGm.linkedMemberId ||
        callerGm.linkedMemberId !== memberId
      ) {
        return {
          success: false,
          code: 403,
          message: "Chỉ được gắn ảnh cho node của chính mình",
          data: null,
        };
      }
      // role allowed for all (viewer self-pin is a viewer right); no role check
      const tree = mockDb.families[groupId];
      if (tree) {
        const member = tree.members.find(
          (m: { id: string }) => m.id === memberId,
        );
        if (member) {
          (member as { mediaId?: string }).mediaId = mediaId;
        }
      }
      return {
        success: true,
        code: 200,
        message: "OK",
        data: { memberId, mediaId },
      };
    },
  );

  // PATCH /api/group-family/:groupId/transfer-ownership
  registerMock(
    "PATCH",
    `${API_PREFIX}/group-family/:groupId/transfer-ownership`,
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
      const caller = resolveUserId(ctx);
      if (!caller || group.ownerId !== caller) {
        return {
          success: false,
          code: 403,
          message: "Không có quyền",
          data: null,
        };
      }
      const body = (ctx.body ?? {}) as { memberId?: string };
      const memberId = body.memberId;
      if (!memberId) {
        return {
          success: false,
          code: 400,
          message: "Thiếu người nhận",
          data: null,
        };
      }
      const recipient = mockDb.groupMembers.find(
        (m) =>
          m.groupId === groupId &&
          (m.membershipId === memberId || m.userId === memberId),
      );
      if (!recipient) {
        return {
          success: false,
          code: 404,
          message: "Người nhận không tồn tại",
          data: null,
        };
      }
      const oldOwnerId = group.ownerId;
      // old owner -> EDITOR
      const oldGm = mockDb.groupMembers.find(
        (m) => m.groupId === groupId && m.userId === oldOwnerId,
      );
      if (oldGm) oldGm.role = "EDITOR";
      group.members[oldOwnerId] = "EDITOR";
      // recipient -> OWNER
      recipient.role = "OWNER";
      group.members[recipient.userId] = "OWNER";
      group.ownerId = recipient.userId;
      return {
        success: true,
        code: 200,
        message: "OK",
        data: { groupId, ownerId: recipient.userId },
      };
    },
  );
}

