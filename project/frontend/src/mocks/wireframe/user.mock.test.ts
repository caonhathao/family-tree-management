/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { API_PREFIX } from "@/lib/api/api-client.lib";
import { clearMocks, matchMockRequest } from "./registry";
import { resetMockDb, mockDb } from "./db";
import { installWireframeMocks } from "./index";

describe("user mock handlers", () => {
  beforeEach(() => {
    clearMocks();
    resetMockDb();
    installWireframeMocks();
  });
  afterEach(() => clearMocks());

  it("gets profile for u1", async () => {
    const res = (await matchMockRequest("GET", `${API_PREFIX}/users/u1`, null, {
      "x-user-id": "u1",
    })) as any;
    expect(res.success).toBe(true);
    expect(res.data.id).toBe("u1");
    expect(res.data.fullName).toBe("Nguyễn Thanh Hà");
    expect(res.data.email).toBe("owner_demo@example.com");
    expect(res.data.avatar).toBe("https://mock.avatar/u1.png");
    expect(Array.isArray(res.data.providers)).toBe(true);
  });

  it("updates name and avatar", async () => {
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/users/u1`,
      { fullName: "Tên mới", avatar: "https://mock.avatar/new.png" },
      { "x-user-id": "u1" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.data.fullName).toBe("Tên mới");
    expect(res.data.avatar).toBe("https://mock.avatar/new.png");
    const u = mockDb.users.find((x) => x.id === "u1");
    expect(u?.fullName).toBe("Tên mới");
    expect(u?.avatar).toBe("https://mock.avatar/new.png");
  });

  it("changes email", async () => {
    const res = (await matchMockRequest(
      "POST",
      `${API_PREFIX}/users/u1/change-email`,
      { newEmail: "new@example.com", password: "DemoPass!123" },
      { "x-user-id": "u1" },
    )) as any;
    expect(res.success).toBe(true);
    const u = mockDb.users.find((x) => x.id === "u1");
    expect(u?.email).toBe("new@example.com");
  });

  it("lists providers", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/users/u1/auth-providers`,
      null,
      { "x-user-id": "u1" },
    )) as any;
    expect(res.success).toBe(true);
    expect(Array.isArray(res.data)).toBe(true);
    expect(res.data.length).toBeGreaterThan(0);
  });

  it("delete account transfers ownership", async () => {
    const beforeOwner = mockDb.groups.find((g) => g.id === "grp_demo")?.ownerId;
    expect(beforeOwner).toBe("owner_demo");
    const res = (await matchMockRequest(
      "DELETE",
      `${API_PREFIX}/auth/account`,
      { password: "DemoPass!123" },
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    const group = mockDb.groups.find((g) => g.id === "grp_demo");
    expect(group).toBeTruthy();
    expect(group?.ownerId).not.toBe("owner_demo");
    expect(mockDb.users.find((u) => u.id === "owner_demo")).toBeUndefined();
  });

  it("gets auth logs", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/users/u1/auth-logs`,
      null,
      { "x-user-id": "u1" },
    )) as any;
    expect(res.success).toBe(true);
  });
});

