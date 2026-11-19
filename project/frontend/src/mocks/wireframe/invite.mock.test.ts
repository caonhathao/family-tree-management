/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { API_PREFIX } from "@/lib/api/api-client.lib";
import { clearMocks, matchMockRequest } from "./registry";
import { resetMockDb } from "./db";
import { installWireframeMocks } from "./index";

describe("invite mock handler", () => {
  beforeEach(() => {
    clearMocks();
    resetMockDb();
    installWireframeMocks();
  });
  afterEach(() => clearMocks());

  it("returns valid invite info", async () => {
    const res = await matchMockRequest(
      "GET",
      `${API_PREFIX}/invite/inv_9c41f2`,
      null,
    );
    expect((res as any).success).toBe(true);
    expect((res as any).code).toBe(200);
    const data = (res as any).data;
    expect(data.token).toBe("inv_9c41f2");
    expect(data.status).toBe("valid");
    expect(data.groupName).toBe("Nhà họ Nguyễn – Trần");
    expect(data.inviterName).toBe("Nguyễn Thanh Hà");
    expect(data.role).toBe("VIEWER");
    expect(typeof data.expiresAt).toBe("string");
    expect(data.groupId).toBe("grp_demo");
  });

  it("returns 404 for unknown token", async () => {
    const res = await matchMockRequest(
      "GET",
      `${API_PREFIX}/invite/unknown_token`,
      null,
    );
    expect((res as any).success).toBe(false);
    expect((res as any).code).toBe(404);
    expect((res as any).errors).toEqual({ token: ["INVITE_EXPIRED"] });
  });

  it("returns 404 for expired token", async () => {
    const res = await matchMockRequest(
      "GET",
      `${API_PREFIX}/invite/inv_old`,
      null,
    );
    expect((res as any).code).toBe(404);
    expect((res as any).errors).toEqual({ token: ["INVITE_EXPIRED"] });
  });

  it("creates invite for OWNER caller", async () => {
    const res = (await matchMockRequest(
      "POST",
      `${API_PREFIX}/invite`,
      { groupId: "grp_demo" },
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.code).toBe(200);
    expect(typeof res.data.token).toBe("string");
    expect(res.data.token).toMatch(/^inv_/);
    expect(typeof res.data.expiresAt).toBe("string");
    expect(typeof res.data.inviteUrl).toBe("string");
    expect(res.data.inviteUrl).toContain(res.data.token);
    const diff = new Date(res.data.expiresAt).getTime() - Date.now();
    expect(diff).toBeGreaterThan(6 * 24 * 60 * 60 * 1000);
    expect(diff).toBeLessThan(8 * 24 * 60 * 60 * 1000);
  });

  it("creates invite for EDITOR caller", async () => {
    await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/group-member/mem_demo`,
      { role: "EDITOR" },
      { "x-user-id": "owner_demo" },
    );
    const res = (await matchMockRequest(
      "POST",
      `${API_PREFIX}/invite`,
      { groupId: "grp_demo" },
      { "x-user-id": "demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.code).toBe(200);
  });

  it("returns 403 for VIEWER caller", async () => {
    const res = (await matchMockRequest(
      "POST",
      `${API_PREFIX}/invite`,
      { groupId: "grp_demo" },
      { "x-user-id": "demo" },
    )) as any;
    expect(res.success).toBe(false);
    expect(res.code).toBe(403);
  });
});

