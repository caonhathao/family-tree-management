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
}
