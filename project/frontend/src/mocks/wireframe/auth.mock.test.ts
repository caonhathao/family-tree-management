import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { API_PREFIX } from "@/lib/api/api-client.lib";
import { clearMocks, matchMockRequest } from "./registry";
import { resetMockDb, mockDb } from "./db";
import { installWireframeMocks } from "./index";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Envelope = {
  success: boolean;
  code: number;
  message?: string;
  data?: any;
  errors?: Record<string, string[]>;
};

describe("auth mock handlers", () => {
  beforeEach(() => {
    clearMocks();
    resetMockDb();
    installWireframeMocks();
  });
  afterEach(() => clearMocks());

  it("registers a new user", async () => {
    const res = await matchMockRequest("POST", `${API_PREFIX}/auth/register`, {
      fullName: "Nguyen Van A",
      email: "a@example.com",
      password: "password123",
    });
    expect(res).not.toBeNull();
    const data = (res as Envelope).data;
    expect((res as Envelope).success).toBe(true);
    expect((res as Envelope).code).toBe(200);
    expect(data.user.fullName).toBe("Nguyen Van A");
    expect(data.user.email).toBe("a@example.com");
    expect(data.user.groupId).toBeNull();
    expect(data.user.avatar).toBeNull();
    expect(data.user.role).toBe("USER");
    expect(data.tokens.accessToken).toBe(`mock.${data.user.id}`);
    expect(data.tokens.refreshToken).toBe(`mock-refresh.${data.user.id}`);
  });

  it("rejects duplicate email", async () => {
    await matchMockRequest("POST", `${API_PREFIX}/auth/register`, {
      fullName: "A",
      email: "dup@example.com",
      password: "password123",
    });
    const res = await matchMockRequest("POST", `${API_PREFIX}/auth/register`, {
      fullName: "B",
      email: "dup@example.com",
      password: "password123",
    });
    expect((res as Envelope).success).toBe(false);
    expect((res as Envelope).code).toBe(400);
    expect((res as Envelope).errors).toEqual({
      email: ["Email đã được sử dụng"],
    });
  });

  it("register with valid invite token joins group", async () => {
    const res = await matchMockRequest(
      "POST",
      `${API_PREFIX}/auth/register?token=inv_9c41f2`,
      {
        fullName: "Invitee",
        email: "inv@example.com",
        password: "password123",
      },
    );
    const data = (res as Envelope).data;
    expect(data.user.groupId).toBe("grp_demo");
    expect(data.group).toEqual({
      id: "grp_demo",
      name: "Nhà họ Nguyễn – Trần",
      role: "VIEWER",
    });
    const member = mockDb.groups.find((g) => g.id === "grp_demo")!.members[
      data.user.id
    ];
    expect(member).toBe("VIEWER");
  });

  it("register with expired invite token returns 404", async () => {
    const res = await matchMockRequest(
      "POST",
      `${API_PREFIX}/auth/register?token=inv_old`,
      { fullName: "X", email: "x@example.com", password: "password123" },
    );
    expect((res as Envelope).success).toBe(false);
    expect((res as Envelope).code).toBe(404);
    expect((res as Envelope).errors).toEqual({ token: ["INVITE_EXPIRED"] });
  });

  it("register with unknown invite token returns 404", async () => {
    const res = await matchMockRequest(
      "POST",
      `${API_PREFIX}/auth/register?token=does_not_exist`,
      { fullName: "X", email: "y@example.com", password: "password123" },
    );
    expect((res as Envelope).code).toBe(404);
  });

  it("login unknown email and wrong password are deep-equal", async () => {
    await matchMockRequest("POST", `${API_PREFIX}/auth/register`, {
      fullName: "U",
      email: "u@example.com",
      password: "rightpass",
    });
    const unknown = await matchMockRequest(
      "POST",
      `${API_PREFIX}/auth/login-base`,
      {
        email: "nope@example.com",
        password: "whatever",
      },
    );
    const wrong = await matchMockRequest(
      "POST",
      `${API_PREFIX}/auth/login-base`,
      {
        email: "u@example.com",
        password: "wrongpass",
      },
    );
    const expected = {
      success: false,
      code: 401,
      message: "Email hoặc mật khẩu không đúng",
      data: null,
    };
    expect(unknown).toEqual(expected);
    expect(wrong).toEqual(expected);
    expect(unknown).toEqual(wrong);
  });

  it("login success returns tokens", async () => {
    await matchMockRequest("POST", `${API_PREFIX}/auth/register`, {
      fullName: "U",
      email: "u2@example.com",
      password: "rightpass",
    });
    const res = await matchMockRequest(
      "POST",
      `${API_PREFIX}/auth/login-base`,
      {
        email: "u2@example.com",
        password: "rightpass",
      },
    );
    expect((res as Envelope).success).toBe(true);
    expect((res as Envelope).code).toBe(200);
    const data = (res as Envelope).data;
    expect(data.tokens.accessToken).toBe(`mock.${data.user.id}`);
  });

  it("me returns user from header token", async () => {
    const reg = await matchMockRequest("POST", `${API_PREFIX}/auth/register`, {
      fullName: "Me",
      email: "me@example.com",
      password: "password123",
    });
    const id = (reg as Envelope).data.user.id;
    const res = await matchMockRequest("GET", `${API_PREFIX}/auth/me`, null, {
      Authorization: `Bearer mock.${id}`,
    });
    const u = (res as Envelope).data.user;
    expect(u.id).toBe(id);
    expect(u.email).toBe("me@example.com");
    expect(u.hasGroup).toBe(false);
    expect(u.groupId).toBeNull();
    expect(u.groupRole).toBeNull();
  });

  it("me returns user from query __mockToken", async () => {
    const reg = await matchMockRequest("POST", `${API_PREFIX}/auth/register`, {
      fullName: "Me2",
      email: "me2@example.com",
      password: "password123",
    });
    const id = (reg as Envelope).data.user.id;
    const res = await matchMockRequest(
      "GET",
      `${API_PREFIX}/auth/me?__mockToken=mock.${id}`,
      null,
    );
    expect((res as Envelope).data.user.id).toBe(id);
  });

  it("me returns 401 without token", async () => {
    const res = await matchMockRequest("GET", `${API_PREFIX}/auth/me`, null);
    expect((res as Envelope).success).toBe(false);
    expect((res as Envelope).code).toBe(401);
    expect((res as Envelope).message).toBe("Không xác thực");
  });

  it("me groupRole OWNER for owner", async () => {
    const res = await matchMockRequest(
      "GET",
      `${API_PREFIX}/auth/me?__mockToken=mock.owner_demo`,
      null,
    );
    const u = (res as Envelope).data.user;
    expect(u.hasGroup).toBe(true);
    expect(u.groupRole).toBe("OWNER");
  });

  it("me groupRole VIEWER for invitee", async () => {
    const reg = await matchMockRequest(
      "POST",
      `${API_PREFIX}/auth/register?token=inv_9c41f2`,
      { fullName: "V", email: "v@example.com", password: "password123" },
    );
    const id = (reg as Envelope).data.user.id;
    const res = await matchMockRequest(
      "GET",
      `${API_PREFIX}/auth/me?__mockToken=mock.${id}`,
      null,
    );
    expect((res as Envelope).data.user.groupRole).toBe("VIEWER");
  });

  it("forgot-password always 200 for known and unknown", async () => {
    const r1 = await matchMockRequest(
      "POST",
      `${API_PREFIX}/auth/forgot-password`,
      {
        email: "known@example.com",
      },
    );
    const r2 = await matchMockRequest(
      "POST",
      `${API_PREFIX}/auth/forgot-password`,
      {
        email: "unknown@example.com",
      },
    );
    expect(r1).toEqual({ success: true, code: 200, message: "OK", data: null });
    expect(r2).toEqual({ success: true, code: 200, message: "OK", data: null });
  });

  it("reset succeeds for rst_valid", async () => {
    const res = await matchMockRequest("POST", `${API_PREFIX}/auth/reset`, {
      password: "newpass123",
      token: "rst_valid",
    });
    expect((res as Envelope).success).toBe(true);
    expect((res as Envelope).code).toBe(200);
  });

  it("reset fails for invalid token", async () => {
    const res = await matchMockRequest("POST", `${API_PREFIX}/auth/reset`, {
      password: "newpass123",
      token: "bad_token",
    });
    expect((res as Envelope).success).toBe(false);
    expect((res as Envelope).code).toBe(400);
    expect((res as Envelope).errors).toEqual({
      token: ["RESET_TOKEN_INVALID"],
    });
  });
});

