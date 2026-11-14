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
});
