import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { clearMocks, matchMockRequest, registerMock } from "./registry";
import type { ApiResponse } from "@/types/api.types";

describe("mock registry", () => {
  beforeEach(() => clearMocks());
  afterEach(() => clearMocks());

  it("matches /api/invite/:token and exposes params.token", async () => {
    registerMock("GET", "/api/invite/:token", (ctx) => ({
      success: true,
      code: 200,
      message: "ok",
      data: { token: ctx.params.token },
    }));

    const res = await matchMockRequest("GET", "/api/invite/inv_1", null);
    expect(res).not.toBeNull();
    expect((res as ApiResponse<{ token: string }>).data?.token).toBe("inv_1");
  });

  it("returns null for wrong method", async () => {
    registerMock("GET", "/api/invite/:token", () => ({
      success: true,
      code: 200,
      message: "ok",
      data: null,
    }));

    const res = await matchMockRequest("POST", "/api/invite/inv_1", null);
    expect(res).toBeNull();
  });

  it("returns null for unmatched path", async () => {
    registerMock("GET", "/api/invite/:token", () => ({
      success: true,
      code: 200,
      message: "ok",
      data: null,
    }));

    const res = await matchMockRequest("GET", "/api/other", null);
    expect(res).toBeNull();
  });

  it("parses query string without affecting path matching", async () => {
    registerMock("GET", "/api/invite/:token", (ctx) => ({
      success: true,
      code: 200,
      message: "ok",
      data: { q: ctx.query.get("foo") },
    }));

    const res = await matchMockRequest(
      "GET",
      "/api/invite/inv_1?foo=bar",
      null,
    );
    expect(res).not.toBeNull();
    expect((res as ApiResponse<{ q: string | null }>).data?.q).toBe("bar");
  });

  it("clearMocks empties registry", async () => {
    registerMock("GET", "/api/invite/:token", () => ({
      success: true,
      code: 200,
      message: "ok",
      data: null,
    }));
    clearMocks();
    const res = await matchMockRequest("GET", "/api/invite/inv_1", null);
    expect(res).toBeNull();
  });
});

