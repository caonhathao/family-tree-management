/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { API_PREFIX } from "@/lib/api/api-client.lib";
import { clearMocks, matchMockRequest } from "./registry";
import { resetMockDb, mockDb } from "./db";
import { installWireframeMocks } from "./index";

describe("group mock handler", () => {
  beforeEach(() => {
    clearMocks();
    resetMockDb();
    installWireframeMocks();
  });
  afterEach(() => clearMocks());

  it("creates a group for a fresh user", async () => {
    const res = await matchMockRequest(
      "POST",
      `${API_PREFIX}/group-family`,
      { name: "Nhà mới" },
      { "x-user-id": "u2" },
    );
    expect((res as any).success).toBe(true);
    expect((res as any).code).toBe(200);
    const data = (res as any).data;
    expect(data.role).toBe("OWNER");
    expect(typeof data.id).toBe("string");
    expect(data.name).toBe("Nhà mới");
    const user = mockDb.users.find((u) => u.id === "u2");
    expect(user?.groupId).toBe(data.id);
  });

  it("returns 409 for user with existing group", async () => {
    const res = await matchMockRequest(
      "POST",
      `${API_PREFIX}/group-family`,
      { name: "Nhà mới" },
      { "x-user-id": "u1" },
    );
    expect((res as any).success).toBe(false);
    expect((res as any).code).toBe(409);
    expect((res as any).message).toBe("Tài khoản đã có cây gia phả");
    expect((res as any).data).toEqual({
      existingGroupId: "grp_demo",
      existingGroupName: "Nhà họ Nguyễn – Trần",
    });
    expect((res as any).errors).toEqual({ group: ["ONE_TREE_PER_ACCOUNT"] });
  });
});
