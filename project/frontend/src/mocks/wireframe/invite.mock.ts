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
  if (auth) {
    const fromAuth = mockUserIdFromToken(auth);
    if (fromAuth) return fromAuth;
  }

  const body = (ctx.body ?? {}) as { userId?: string };
  if (body.userId) {
    const fromBody = mockUserIdFromToken(
      body.userId.startsWith("mock.") ? body.userId : `mock.${body.userId}`,
    );
    if (fromBody) return fromBody;
    if (mockDb.users.some((u) => u.id === body.userId)) return body.userId;
  }

  const queryToken =
    ctx.query.get("__mockToken") ??
    ctx.query.get("token") ??
    ctx.query.get("userId");
  if (queryToken) {
    const fromQuery = mockUserIdFromToken(
      queryToken.startsWith("mock.") ? queryToken : `mock.${queryToken}`,
    );
    if (fromQuery) return fromQuery;
  }

  return null;
}

export function registerInviteMocks(): void {
  registerMock("GET", `${API_PREFIX}/invite/:token`, (ctx: MockRequestCtx) => {
    const token = ctx.params.token;
    const invite = mockDb.invites.find((i) => i.token === token);
    if (!invite || invite.status !== "valid") {
      // also treat expired by date
      if (invite && new Date() > new Date(invite.expiresAt)) {
        // fall through to 404
      }
      return {
        success: false,
        code: 404,
        message: "Link mời không còn hiệu lực",
        data: null,
        errors: { token: ["INVITE_EXPIRED"] },
      };
    }
    if (new Date() > new Date(invite.expiresAt)) {
      return {
        success: false,
        code: 404,
        message: "Link mời không còn hiệu lực",
        data: null,
        errors: { token: ["INVITE_EXPIRED"] },
      };
    }
    return {
      success: true,
      code: 200,
      message: "OK",
      data: {
        id: invite.id ?? invite.token,
        token: invite.token,
        status: "valid",
        groupName: invite.groupName,
        inviterName: invite.inviterName,
        role: invite.role,
        expiresAt: invite.expiresAt,
        groupId: invite.groupId,
        senderId: invite.senderId,
        targetId: invite.targetId,
      },
    };
  });

  registerMock(
    "POST",
    `${API_PREFIX}/group-family/join`,
    (ctx: MockRequestCtx) => {
      const token = ctx.query.get("token");
      const invite = mockDb.invites.find(
        (i) => i.token === token && i.status === "valid",
      );
      if (!invite) {
        return {
          success: false,
          code: 404,
          message: "Link mời không còn hiệu lực",
          data: null,
          errors: { token: ["INVITE_EXPIRED"] },
        };
      }
      const userId = ctx.headers?.["x-user-id"] ?? null;
      return {
        success: true,
        code: 200,
        message: "OK",
        data: {
          id: `join_${invite.token}`,
          groupId: invite.groupId,
          memberId: userId ?? "u1",
          role: "VIEWER",
        },
      };
    },
  );

  // POST /api/invite (create)
  registerMock("POST", `${API_PREFIX}/invite`, (ctx: MockRequestCtx) => {
    const body = (ctx.body ?? {}) as { groupId?: string };
    const groupId = body.groupId;

    const caller = resolveUserId(ctx);
    if (!caller) {
      return {
        success: false,
        code: 401,
        message: "Không xác thực",
        data: null,
      };
    }

    if (!groupId) {
      return {
        success: false,
        code: 400,
        message: "Thiếu mã nhóm",
        data: null,
      };
    }

    const group = mockDb.groups.find((g) => g.id === groupId);
    if (!group) {
      return {
        success: false,
        code: 404,
        message: "Nhóm không tồn tại",
        data: null,
      };
    }

    const member =
      mockDb.groupMembers.find(
        (m) => m.groupId === groupId && m.userId === caller,
      ) ?? null;
    const role = member?.role ?? group.members[caller];
    if (role !== "OWNER" && role !== "EDITOR") {
      return {
        success: false,
        code: 403,
        message: "Không có quyền",
        data: null,
      };
    }

    const user = mockDb.users.find((u) => u.id === caller);
    const token = nextId("inv");
    const expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000,
    ).toISOString();
    const inviteId = token;

    mockDb.invites.push({
      id: inviteId,
      token,
      status: "valid",
      groupName: group.name,
      inviterName: user?.fullName ?? "",
      role: "VIEWER",
      expiresAt,
      groupId,
      senderId: caller,
      targetId: null,
      createdAt: new Date().toISOString(),
    });

    return {
      success: true,
      code: 200,
      message: "OK",
      data: {
        id: inviteId,
        token,
        groupId,
        senderId: caller,
        targetId: null,
        expiresAt,
        inviteUrl: `/invite?token=${token}`,
        inviteLink: `/invite?token=${token}`,
      },
    };
  });
}

