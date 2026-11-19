import { API_PREFIX } from "@/lib/api/api-client.lib";
import { registerMock } from "./registry";
import { mockDb, mockUserIdFromToken } from "./db";
import type { MockRequestCtx } from "./registry";

export interface MockUserProfile {
  id: string;
  fullName: string;
  avatar: string | null;
  email: string;
  providers: { id: string; provider: string }[];
}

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

function bodyField(ctx: MockRequestCtx, key: string): unknown {
  const body = ctx.body;
  if (body instanceof FormData) return body.get(key);
  if (body && typeof body === "object") {
    return (body as Record<string, unknown>)[key];
  }
  return undefined;
}

function buildProfile(user: (typeof mockDb.users)[number]): MockUserProfile {
  const up = user.userProfile;
  return {
    id: user.id,
    fullName: up?.fullName ?? user.fullName,
    avatar: up?.avatar ?? user.avatar ?? null,
    email: user.email,
    providers:
      user.providers ??
      user.accounts
        ?.map((a) => a.authProvider)
        .filter(Boolean)
        .map((p) => ({ id: p!.accountId, provider: p!.provider })) ??
      [],
  };
}

function groupCountFor(userId: string): number {
  return mockDb.groupMembers.filter((m) => m.userId === userId).length;
}

export function registerUserMocks(): void {
  // GET /api/users/:id
  registerMock("GET", `${API_PREFIX}/users/:id`, (ctx: MockRequestCtx) => {
    const id = ctx.params.id;
    const user = mockDb.users.find((u) => u.id === id);
    if (!user) {
      return {
        success: false,
        code: 404,
        message: "Người dùng không tồn tại",
        data: null,
      };
    }
    const profile = buildProfile(user);
    const up = user.userProfile;
    return {
      success: true,
      code: 200,
      message: "OK",
      data: {
        ...profile,
        userProfile: {
          fullName: up?.fullName ?? user.fullName,
          memorableName: up?.memorableName ?? "",
          avatar: up?.avatar ?? user.avatar ?? null,
          address: up?.address ?? "",
          dateOfBirth: up?.dateOfBirth ?? null,
          biography: up?.biography ?? "",
          gender: up?.gender ?? "UNKNOWN",
        },
        groups: groupCountFor(user.id),
        invites: 0,
      },
    };
  });

  // PATCH /api/users/:id
  registerMock("PATCH", `${API_PREFIX}/users/:id`, (ctx: MockRequestCtx) => {
    const id = ctx.params.id;
    const user = mockDb.users.find((u) => u.id === id);
    if (!user) {
      return {
        success: false,
        code: 404,
        message: "Người dùng không tồn tại",
        data: null,
      };
    }

    const fullName = bodyField(ctx, "fullName") ?? bodyField(ctx, "name");
    if (typeof fullName === "string" && fullName.trim() !== "") {
      user.fullName = fullName;
      if (user.userProfile) user.userProfile.fullName = fullName;
    }

    const avatarField = bodyField(ctx, "avatar");
    if (typeof avatarField === "string") {
      user.avatar = avatarField;
      if (user.userProfile) user.userProfile.avatar = avatarField;
    } else if (avatarField instanceof File) {
      user.avatar = `https://mock.avatar/${user.id}.jpg`;
      if (user.userProfile) user.userProfile.avatar = user.avatar;
    }
    const avatarUrl = bodyField(ctx, "avatarUrl");
    if (typeof avatarUrl === "string") {
      user.avatar = avatarUrl;
      if (user.userProfile) user.userProfile.avatar = avatarUrl;
    }

    const memorableName = bodyField(ctx, "memorableName");
    if (typeof memorableName === "string" && user.userProfile) {
      user.userProfile.memorableName = memorableName;
    }
    const address = bodyField(ctx, "address");
    if (typeof address === "string" && user.userProfile) {
      user.userProfile.address = address;
    }
    const biography = bodyField(ctx, "biography");
    if (typeof biography === "string" && user.userProfile) {
      user.userProfile.biography = biography;
    }
    const dateOfBirth = bodyField(ctx, "dateOfBirth");
    if (typeof dateOfBirth === "string" && user.userProfile) {
      user.userProfile.dateOfBirth = dateOfBirth;
    }

    const profile = buildProfile(user);
    const up = user.userProfile;
    return {
      success: true,
      code: 200,
      message: "OK",
      data: {
        ...profile,
        userProfile: {
          fullName: up?.fullName ?? user.fullName,
          memorableName: up?.memorableName ?? "",
          avatar: up?.avatar ?? user.avatar ?? null,
          address: up?.address ?? "",
          dateOfBirth: up?.dateOfBirth ?? null,
          biography: up?.biography ?? "",
          gender: up?.gender ?? "UNKNOWN",
        },
        groups: groupCountFor(user.id),
        invites: 0,
      },
    };
  });

  // helper to perform change email
  const changeEmailHandler = (ctx: MockRequestCtx, id: string) => {
    const user = mockDb.users.find((u) => u.id === id);
    if (!user) {
      return {
        success: false,
        code: 404,
        message: "Người dùng không tồn tại",
        data: null,
      };
    }
    const caller = resolveUserId(ctx);
    const target = caller ?? id;
    const targetUser = mockDb.users.find((u) => u.id === target);
    if (!targetUser) {
      return {
        success: false,
        code: 401,
        message: "Không xác thực",
        data: null,
      };
    }

    const newEmail =
      (bodyField(ctx, "newEmail") as string | undefined) ??
      (bodyField(ctx, "email") as string | undefined);
    const password = bodyField(ctx, "password") as string | undefined;

    if (targetUser.password && password && password !== targetUser.password) {
      return {
        success: false,
        code: 401,
        message: "Mật khẩu không đúng",
        data: null,
      };
    }

    if (newEmail && newEmail.trim() !== "") {
      targetUser.email = newEmail.trim();
      if (user.id !== targetUser.id) user.email = targetUser.email;
    }

    return {
      success: true,
      code: 200,
      message: "OK",
      data: { success: true, message: "ok" },
    };
  };

  // POST /api/users/:id/change-email
  registerMock(
    "POST",
    `${API_PREFIX}/users/:id/change-email`,
    (ctx: MockRequestCtx) => changeEmailHandler(ctx, ctx.params.id) as never,
  );

  // POST /api/auth/change-email (frontend current endpoint)
  registerMock(
    "POST",
    `${API_PREFIX}/auth/change-email`,
    (ctx: MockRequestCtx) => {
      const caller = resolveUserId(ctx);
      const id = caller ?? mockDb.users[0]?.id ?? "";
      return changeEmailHandler(ctx, id) as never;
    },
  );

  // GET /api/users/:id/auth-providers
  registerMock(
    "GET",
    `${API_PREFIX}/users/:id/auth-providers`,
    (ctx: MockRequestCtx) => {
      const id = ctx.params.id;
      const user = mockDb.users.find((u) => u.id === id);
      if (!user) {
        return {
          success: false,
          code: 404,
          message: "Người dùng không tồn tại",
          data: null,
        };
      }
      return {
        success: true,
        code: 200,
        message: "OK",
        data: user.providers ?? [],
      };
    },
  );

  // GET /api/users/:id/auth-logs
  registerMock(
    "GET",
    `${API_PREFIX}/users/:id/auth-logs`,
    (ctx: MockRequestCtx) => {
      const id = ctx.params.id;
      const user = mockDb.users.find((u) => u.id === id);
      if (!user) {
        return {
          success: false,
          code: 404,
          message: "Người dùng không tồn tại",
          data: null,
        };
      }
      const page = Number(ctx.query.get("page") ?? "1") || 1;
      const limit = Number(ctx.query.get("limit") ?? "10") || 10;
      const logs = mockDb.authLogs.filter((l) => l.userId === id);
      const totalItems = logs.length;
      const totalPages = Math.ceil(totalItems / limit) || 0;
      const start = (page - 1) * limit;
      const data = logs.slice(start, start + limit);
      return {
        success: true,
        code: 200,
        message: "OK",
        data: {
          data,
          pagination: {
            totalItems,
            totalPages,
            currentPage: page,
            pageSize: limit,
          },
        },
      };
    },
  );

  // DELETE /api/auth/account
  registerMock(
    "DELETE",
    `${API_PREFIX}/auth/account`,
    (ctx: MockRequestCtx) => {
      const caller = resolveUserId(ctx);
      if (!caller) {
        return {
          success: false,
          code: 401,
          message: "Không xác thực",
          data: null,
        };
      }
      const user = mockDb.users.find((u) => u.id === caller);
      if (!user) {
        return {
          success: false,
          code: 404,
          message: "Người dùng không tồn tại",
          data: null,
        };
      }

      const password = bodyField(ctx, "password") as string | undefined;
      if (user.password && password && password !== user.password) {
        return {
          success: false,
          code: 401,
          message: "Mật khẩu không đúng",
          data: null,
        };
      }

      // transfer ownership for groups owned by this user
      const ownedGroups = mockDb.groups.filter((g) => g.ownerId === caller);
      for (const group of ownedGroups) {
        const candidates = mockDb.groupMembers.filter(
          (m) => m.groupId === group.id && m.userId !== caller,
        );
        const successor =
          candidates.find((m) => m.role === "OWNER") ??
          candidates.find((m) => m.role === "EDITOR") ??
          candidates[0];
        if (successor) {
          const oldGm = mockDb.groupMembers.find(
            (m) => m.groupId === group.id && m.userId === caller,
          );
          if (oldGm) oldGm.role = "EDITOR";
          group.members[caller] = "EDITOR";
          successor.role = "OWNER";
          group.members[successor.userId] = "OWNER";
          group.ownerId = successor.userId;
        } else {
          // no successor: remove group
          mockDb.groups = mockDb.groups.filter((g) => g.id !== group.id);
          delete mockDb.families[group.id];
        }
      }

      // cleanup user memberships
      mockDb.groupMembers = mockDb.groupMembers.filter(
        (m) => m.userId !== caller,
      );
      // remove user
      mockDb.users = mockDb.users.filter((u) => u.id !== caller);

      return {
        success: true,
        code: 200,
        message: "OK",
        data: { success: true },
      };
    },
  );
}

