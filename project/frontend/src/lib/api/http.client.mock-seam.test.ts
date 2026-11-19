import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { mockDb } from "@/mocks/wireframe/db";

const envState = vi.hoisted(() => ({ wireframeMocks: true }));

vi.mock("@/lib/env/env-config.lib", () => ({
  EnvConfig: {
    backendApiUrl: "http://localhost:3001",
    get wireframeMocks() {
      return envState.wireframeMocks;
    },
  },
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: vi.fn(() => undefined) })),
  headers: vi.fn(async () => ({ get: vi.fn(() => null) })),
}));

describe("http.client mock seam (lazy install)", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    envState.wireframeMocks = true;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("installs wireframe handlers lazily and returns mock envelope without fetch", async () => {
    const { apiRequest } = await import("./http.client");

    const res = await apiRequest<{ groupName: string }>("invite/inv_9c41f2", {
      method: "GET",
      auth: false,
    });

    const expected = mockDb.invites.find(
      (i) => i.token === "inv_9c41f2",
    )?.groupName;
    expect(res.data?.groupName).toBe(expected);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps the 409 conflict data on the thrown ServiceError", async () => {
    const { apiRequest } = await import("./http.client");
    const { ServiceError } = await import("@/lib/res/service-error");

    // `u1` đã có cây `grp_demo` → mock group handler trả 409 ONE_TREE_PER_ACCOUNT
    await expect(
      apiRequest("group-family", {
        method: "POST",
        body: { name: "Nhà mới", role: "OWNER" },
        headers: { "x-user-id": "u1" },
      }),
    ).rejects.toMatchObject({
      name: "ServiceError",
      statusCode: 409,
      data: {
        existingGroupId: "grp_demo",
        existingGroupName: "Nhà họ Nguyễn – Trần",
      },
    });

    expect(new ServiceError("x").data).toBeUndefined();
  });
});

