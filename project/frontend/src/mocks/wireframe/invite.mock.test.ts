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
});
