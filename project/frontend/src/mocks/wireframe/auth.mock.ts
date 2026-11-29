import { API_PREFIX } from "@/lib/api/api-client.lib";
import { registerMock } from "./registry";
import { mockDb, nextId, mockUserIdFromToken } from "./db";
import type { MockRequestCtx } from "./registry";

export function registerAuthMocks(): void {
  // POST /api/auth/register
  registerMock("POST", `${API_PREFIX}/auth/register`, (ctx: MockRequestCtx) => {
    const body = (ctx.body ?? {}) as {
      fullName?: string;
      email?: string;
      password?: string;
    };
    const fullName = body.fullName ?? "";
    const email = body.email ?? "";
    const password = body.password ?? "";

    const token = ctx.query.get("token");

    // Validate invite token first if present
    let inviteGroupId: string | null = null;
    let inviteGroup: { id: string; name: string; role: "VIEWER" } | undefined;
    if (token) {
      const invite = mockDb.invites.find((i) => i.token === token);
      if (!invite || invite.status !== "valid") {
        return {
          success: false,
          code: 404,
          message: "Link mời không còn hiệu lực",
          data: null,
          errors: { token: ["INVITE_EXPIRED"] },
        };
      }
      inviteGroupId = invite.groupId;
      const grp = mockDb.groups.find((g) => g.id === invite.groupId);
      if (grp) inviteGroup = { id: grp.id, name: grp.name, role: "VIEWER" };
    }

    // Duplicate email check
    const existing = mockDb.users.find((u) => u.email === email);
    if (existing) {
      return {
        success: false,
        code: 400,
        message: "Email đã được sử dụng",
        data: null,
        errors: { email: ["Email đã được sử dụng"] },
      };
    }

    const id = nextId("usr");
    const now = new Date().toISOString();
    const accountId = nextId("acc");
    const profileId = nextId("up");
    const user: (typeof mockDb.users)[number] = {
      id,
      email,
      fullName,
      groupId: inviteGroupId,
      password,
      avatar: null,
      providers: [{ id: accountId, provider: "USER" }],
      userProfile: {
        id: profileId,
        userId: id,
        fullName,
        memorableName: "",
        address: "",
        dateOfBirth: null,
        avatar: null,
        biography: "",
        gender: "UNKNOWN",
        createdAt: now,
        updatedAt: now,
      },
      accounts: [
        {
          id: accountId,
          userId: id,
          password,
          email,
          createdAt: now,
          updatedAt: now,
          authProvider: {
            id: accountId,
            accountId,
            provider: "USER",
            createdAt: now,
            updatedAt: null,
          },
        },
      ],
      emailVerified: false,
      role: "USER",
      createdAt: now,
      updatedAt: now,
    };
    mockDb.users.push(user);

    mockDb.authLogs.push({
      id: nextId("alog"),
      userId: id,
      accountId,
      ipAddress: "127.0.0.1",
      userAgent: "mock-agent",
      type: "REGISTER",
      authBy: "USER",
      createdAt: now,
    });

    if (inviteGroupId) {
      const grp = mockDb.groups.find((g) => g.id === inviteGroupId);
      if (grp) {
        if (!grp.members) grp.members = {};
        grp.members[id] = "VIEWER";
      }
    }

    const data: Record<string, unknown> = {
      user: {
        id,
        fullName,
        email,
        groupId: inviteGroupId,
        avatar: null,
        role: "USER",
        userProfile: user.userProfile,
        accounts: user.accounts,
        emailVerified: false,
        createdAt: now,
        updatedAt: now,
      },
      tokens: {
        accessToken: `mock.${id}`,
        refreshToken: `mock-refresh.${id}`,
        accessTokenExpiresIn: 900,
        refreshTokenExpiresIn: 604800,
      },
    };
    if (inviteGroup) data.group = inviteGroup;

    return {
      success: true,
      code: 200,
      message: "Đăng ký thành công",
      data,
    };
  });

  // POST /api/auth/login-base
  registerMock(
    "POST",
    `${API_PREFIX}/auth/login-base`,
    (ctx: MockRequestCtx) => {
      const body = (ctx.body ?? {}) as { email?: string; password?: string };
      const user = mockDb.users.find((u) => {
        if (u.email !== body.email) return false;
        if (u.password === body.password) return true;
        return (u.accounts ?? []).some(
          (a) =>
            a.password === body.password && a.authProvider?.provider === "USER",
        );
      });
      if (!user) {
        return {
          success: false,
          code: 401,
          message: "Email hoặc mật khẩu không đúng",
          data: null,
        };
      }

      const now = new Date().toISOString();
      const accountId =
        (user.accounts ?? []).find((a) => a.authProvider?.provider === "USER")
          ?.id ??
        user.accounts?.[0]?.id ??
        nextId("acc");
      mockDb.authLogs.push({
        id: nextId("alog"),
        userId: user.id,
        accountId,
        ipAddress: "127.0.0.1",
        userAgent: "mock-agent",
        type: "LOGIN",
        authBy: "USER",
        createdAt: now,
      });

      return {
        success: true,
        code: 200,
        message: "Đăng nhập thành công",
        data: {
          user: {
            id: user.id,
            fullName: user.userProfile?.fullName ?? user.fullName,
            email: user.email,
            groupId: user.groupId,
            avatar: user.userProfile?.avatar ?? user.avatar ?? null,
            role: user.role ?? "USER",
            userProfile: user.userProfile,
            accounts: user.accounts,
            emailVerified: user.emailVerified ?? false,
          },
          tokens: {
            accessToken: `mock.${user.id}`,
            refreshToken: `mock-refresh.${user.id}`,
            accessTokenExpiresIn: 900,
            refreshTokenExpiresIn: 604800,
          },
        },
      };
    },
  );

  // GET /api/auth/me
  registerMock("GET", `${API_PREFIX}/auth/me`, (ctx: MockRequestCtx) => {
    const headerToken =
      ctx.headers?.Authorization ?? ctx.headers?.authorization ?? null;
    let token: string | null = headerToken;
    if (!token) {
      token = ctx.query.get("__mockToken");
    }
    const userId = mockUserIdFromToken(token);
    const user = userId ? mockDb.users.find((u) => u.id === userId) : null;
    if (!user) {
      return {
        success: false,
        code: 401,
        message: "Không xác thực",
        data: null,
      };
    }
    const group = user.groupId
      ? mockDb.groups.find((g) => g.id === user.groupId)
      : null;
    let groupRole: "OWNER" | "EDITOR" | "VIEWER" | null = null;
    if (group) {
      if (group.ownerId === user.id) groupRole = "OWNER";
      else groupRole = group.members?.[user.id] ?? null;
    }
    return {
      success: true,
      code: 200,
      message: "OK",
      data: {
        user: {
          id: user.id,
          fullName: user.userProfile?.fullName ?? user.fullName,
          email: user.email,
          hasGroup: !!user.groupId,
          groupId: user.groupId,
          groupName: group?.name ?? null,
          groupRole,
          avatar: user.userProfile?.avatar ?? user.avatar ?? null,
          role: user.role ?? "USER",
          userProfile: user.userProfile,
          accounts: user.accounts,
          emailVerified: user.emailVerified ?? false,
        },
      },
    };
  });

  // POST /api/auth/forgot-password
  registerMock("POST", `${API_PREFIX}/auth/forgot-password`, () => {
    return {
      success: true,
      code: 200,
      message: "OK",
      data: null,
    };
  });

  // POST /api/auth/reset
  registerMock("POST", `${API_PREFIX}/auth/reset`, (ctx: MockRequestCtx) => {
    const body = (ctx.body ?? {}) as { password?: string; token?: string };
    if (!body.token || !mockDb.resetTokens.includes(body.token)) {
      return {
        success: false,
        code: 400,
        message: "Token không hợp lệ",
        data: null,
        errors: { token: ["RESET_TOKEN_INVALID"] },
      };
    }
    return {
      success: true,
      code: 200,
      message: "Đặt lại mật khẩu thành công",
      data: null,
    };
  });

  // POST /api/auth/change-password
  registerMock(
    "POST",
    `${API_PREFIX}/auth/change-password`,
    (ctx: MockRequestCtx) => {
      const headerToken =
        ctx.headers?.Authorization ?? ctx.headers?.authorization ?? null;
      let token: string | null = headerToken;
      if (!token) token = ctx.query.get("__mockToken");
      const userId = mockUserIdFromToken(token);
      const body = (ctx.body ?? {}) as {
        oldPassword?: string;
        newPassword?: string;
        confirmPassword?: string;
      };
      const resolvedUserId = userId ?? mockDb.users[0]?.id ?? "";
      const user = mockDb.users.find((u) => u.id === resolvedUserId);
      if (!user) {
        return {
          success: false,
          code: 401,
          message: "Không xác thực",
          data: null,
        };
      }
      const account =
        (user.accounts ?? []).find(
          (a) => a.authProvider?.provider === "USER",
        ) ?? user.accounts?.[0];
      const currentPassword = account?.password ?? user.password;
      if (
        currentPassword &&
        body.oldPassword &&
        body.oldPassword !== currentPassword
      ) {
        return {
          success: false,
          code: 401,
          message: "Mật khẩu không đúng",
          data: null,
        };
      }
      if (account) account.password = body.newPassword ?? account.password;
      user.password = body.newPassword ?? user.password;

      mockDb.authLogs.push({
        id: nextId("alog"),
        userId: user.id,
        accountId: account?.id ?? nextId("acc"),
        ipAddress: "127.0.0.1",
        userAgent: "mock-agent",
        type: "PASSWORD",
        authBy: "USER",
        createdAt: new Date().toISOString(),
      });

      return {
        success: true,
        code: 200,
        message: "OK",
        data: { success: true, message: "ok" },
      };
    },
  );

  // POST /api/auth/change-email
  registerMock(
    "POST",
    `${API_PREFIX}/auth/change-email`,
    (ctx: MockRequestCtx) => {
      const headerToken =
        ctx.headers?.Authorization ?? ctx.headers?.authorization ?? null;
      let token: string | null = headerToken;
      if (!token) token = ctx.query.get("__mockToken");
      const userId = mockUserIdFromToken(token);
      const body = (ctx.body ?? {}) as { newEmail?: string; password?: string };
      const resolvedUserId = userId ?? mockDb.users[0]?.id ?? "";
      const user = mockDb.users.find((u) => u.id === resolvedUserId);
      if (!user) {
        return {
          success: false,
          code: 401,
          message: "Không xác thực",
          data: null,
        };
      }
      const account =
        (user.accounts ?? []).find(
          (a) => a.authProvider?.provider === "USER",
        ) ?? user.accounts?.[0];
      const currentPassword = account?.password ?? user.password;
      if (
        currentPassword &&
        body.password &&
        body.password !== currentPassword
      ) {
        return {
          success: false,
          code: 401,
          message: "Mật khẩu không đúng",
          data: null,
        };
      }
      if (body.newEmail && body.newEmail.trim() !== "") {
        user.email = body.newEmail.trim();
        if (account) account.email = body.newEmail.trim();
        if (user.userProfile) {
          // keep profile email in sync if present
        }
      }
      return {
        success: true,
        code: 200,
        message: "OK",
        data: { success: true, message: "ok" },
      };
    },
  );

  // POST /api/auth/logout (optional, keep envelope)
  registerMock("POST", `${API_PREFIX}/auth/logout`, () => {
    return {
      success: true,
      code: 200,
      message: "OK",
      data: null,
    };
  });
}

