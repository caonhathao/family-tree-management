import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "./http.client";
import { clearMocks, registerMock } from "@/mocks/wireframe/registry";
import { ServiceError } from "@/lib/res/service-error";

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

describe("apiRequest mock seam", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    clearMocks();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    envState.wireframeMocks = true;
  });

  afterEach(() => {
    clearMocks();
    vi.unstubAllGlobals();
  });

  it("resolves registered mock without calling fetch when flag is true", async () => {
    registerMock("POST", "/api/x", () => ({
      success: true,
      code: 200,
      message: "ok",
      data: { mocked: true },
    }));

    const res = await apiRequest<{ mocked: boolean }>("/api/x", {
      method: "POST",
      body: {},
    });

    expect(res.data?.mocked).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("calls fetch when flag is false", async () => {
    envState.wireframeMocks = false;
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        code: 200,
        message: "ok",
        data: { real: true },
      }),
    });

    const res = await apiRequest<{ real: boolean }>("/api/x", {
      method: "POST",
      body: {},
    });

    expect(res.data?.real).toBe(true);
    expect(fetchMock).toHaveBeenCalled();
  });

  it("throws ServiceError with code and errors for failing mock", async () => {
    registerMock("POST", "/api/x", () => ({
      success: false,
      code: 409,
      message: "conflict",
      data: null,
      errors: { group: ["ONE_TREE_PER_ACCOUNT"] },
    }));

    let thrown: unknown;
    try {
      await apiRequest("/api/x", { method: "POST", body: {} });
    } catch (e) {
      thrown = e;
    }

    expect(thrown).toBeInstanceOf(ServiceError);
    const err = thrown as ServiceError;
    expect(err.statusCode).toBe(409);
    expect(err.errors).toEqual({ group: ["ONE_TREE_PER_ACCOUNT"] });
  });
});

