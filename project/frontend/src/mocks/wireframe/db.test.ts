import { beforeEach, describe, expect, it } from "vitest";
import { API_PREFIX } from "@/lib/api/api-client.lib";
import { clearMocks, matchMockRequest } from "./registry";
import { mockDb, resetMockDb, mockUserIdFromToken } from "./db";
import { installWireframeMocks } from "./index";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Envelope = {
  success: boolean;
  code: number;
  message?: string;
  data?: any;
};

describe("mock db seeds", () => {
  beforeEach(() => {
    clearMocks();
    resetMockDb();
    installWireframeMocks();
  });

  it("seeds unique emails for every user", () => {
    const emails = mockDb.users.map((u) => u.email);
    expect(new Set(emails).size).toBe(emails.length);
  });

  it("seeds unique ids for every user", () => {
    const ids = mockDb.users.map((u) => u.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("resolves a mock session token to its user id", () => {
    expect(mockUserIdFromToken("mock.u1")).toBe("u1");
    expect(mockUserIdFromToken("Bearer mock.u2")).toBe("u2");
    expect(mockUserIdFromToken("not-a-mock-token")).toBeNull();
    expect(mockUserIdFromToken(null)).toBeNull();
  });

  it("me exposes groupName for a user that owns a tree", async () => {
    const res = await matchMockRequest(
      "GET",
      `${API_PREFIX}/auth/me?__mockToken=mock.owner_demo`,
      null,
    );
    const user = (res as Envelope).data.user;
    expect(user.hasGroup).toBe(true);
    expect(user.groupId).toBe("grp_demo");
    expect(user.groupName).toBe("Nhà họ Nguyễn – Trần");
  });

  it("me exposes groupName null for a user without a tree", async () => {
    const res = await matchMockRequest(
      "GET",
      `${API_PREFIX}/auth/me?__mockToken=mock.u2`,
      null,
    );
    const user = (res as Envelope).data.user;
    expect(user.hasGroup).toBe(false);
    expect(user.groupId).toBeNull();
    expect(user.groupName).toBeNull();
  });
});

