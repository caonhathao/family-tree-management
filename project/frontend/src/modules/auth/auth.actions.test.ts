import { beforeEach, describe, expect, it, vi } from "vitest";

import { apiClient } from "@/lib/api/api-client.lib";

vi.mock("@/lib/api/http.client", () => ({
  apiRequest: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: vi.fn(() => undefined),
    set: vi.fn(),
    delete: vi.fn(),
  })),
  headers: vi.fn(async () => ({ get: vi.fn(() => null) })),
}));

import { apiRequest } from "@/lib/api/http.client";
import { cookies } from "next/headers";
import {
  forgotPasswordAction,
  resetPasswordAction,
  registerAction,
  getCurrentUserAction,
} from "./auth.actions";

describe("auth actions guest flows", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("forgotPasswordAction posts to forgotPassword url", async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      success: true,
      code: 200,
      message: "OK",
      data: null,
    } as never);
    await forgotPasswordAction({ email: "a@b.com" });
    expect(apiRequest).toHaveBeenCalledWith(
      apiClient.auth.forgotPassword.url,
      expect.objectContaining({
        method: apiClient.auth.forgotPassword.method,
        body: { email: "a@b.com" },
      }),
    );
  });

  it("resetPasswordAction posts {password, token} and clears cookies on success", async () => {
    const cookieStore = {
      get: vi.fn(() => undefined),
      set: vi.fn(),
      delete: vi.fn(),
    };
    vi.mocked(cookies).mockResolvedValue(cookieStore as never);
    vi.mocked(apiRequest).mockResolvedValue({
      success: true,
      code: 200,
      message: "OK",
      data: null,
    } as never);
    await resetPasswordAction({ password: "newpass", token: "tok" });
    expect(apiRequest).toHaveBeenCalledWith(
      apiClient.auth.resetPassword.url,
      expect.objectContaining({
        method: apiClient.auth.resetPassword.method,
        body: { password: "newpass", token: "tok" },
      }),
    );
    expect(cookieStore.delete).toHaveBeenCalledWith("access_token");
    expect(cookieStore.delete).toHaveBeenCalledWith("refresh_token");
  });

  it("registerAction forwards token as query (param)", async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      success: true,
      code: 200,
      message: "OK",
      data: {
        user: {},
        tokens: {
          accessToken: "a",
          refreshToken: "r",
          accessTokenExpiresIn: 1,
          refreshTokenExpiresIn: 2,
        },
      },
    } as never);
    const data = {
      email: "a@b.com",
      password: "pw",
      confirmPassword: "pw",
      fullName: "A",
    };
    await registerAction(data, "tok");
    expect(apiRequest).toHaveBeenCalledWith(
      apiClient.auth.register.url,
      expect.objectContaining({
        method: apiClient.auth.register.method,
        body: data,
        query: { token: "tok" },
      }),
    );
  });

  it("registerAction forwards token from data", async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      success: true,
      code: 200,
      message: "OK",
      data: undefined,
    } as never);
    const data = {
      email: "a@b.com",
      password: "pw",
      confirmPassword: "pw",
      fullName: "A",
      token: "tok2",
    };
    await registerAction(data as never);
    expect(apiRequest).toHaveBeenCalledWith(
      apiClient.auth.register.url,
      expect.objectContaining({
        body: {
          email: "a@b.com",
          password: "pw",
          confirmPassword: "pw",
          fullName: "A",
        },
        query: { token: "tok2" },
      }),
    );
  });

  it("getCurrentUserAction reads GET auth/me through the apiRequest seam", async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      success: true,
      code: 200,
      message: "OK",
      data: {
        user: {
          id: "u1",
          email: "a@example.com",
          hasGroup: true,
          groupId: "grp_demo",
          groupName: "Nhà họ Nguyễn – Trần",
        },
      },
    } as never);

    const me = await getCurrentUserAction();

    expect(apiRequest).toHaveBeenCalledWith(
      apiClient.auth.me.url,
      expect.objectContaining({ method: apiClient.auth.me.method }),
    );
    expect(me?.user.hasGroup).toBe(true);
    expect(me?.user.groupName).toBe("Nhà họ Nguyễn – Trần");
  });

  it("getCurrentUserAction returns null when the request fails", async () => {
    vi.mocked(apiRequest).mockRejectedValue(new Error("401"));

    const me = await getCurrentUserAction();

    expect(me).toBeNull();
  });

  it("getCurrentUserAction accepts the flat real-backend me shape { id, role }", async () => {
    // Real backend `GET /api/auth/me` trả `{ id, role }` — phẳng, KHÔNG có
    // wrapper `user` (auth.controller.ts → getMe()).
    vi.mocked(apiRequest).mockResolvedValue({
      success: true,
      code: 200,
      message: "OK",
      data: { id: "u1", role: "USER" },
    } as never);

    const me = await getCurrentUserAction();

    expect(me).not.toBeNull();
    expect(me?.user.id).toBe("u1");
    expect(me?.user.role).toBe("USER");
    // `hasGroup` không có trong shape phẳng → mặc định false (chưa biết user
    // đã có cây hay chưa) → màn "Tạo cây gia phả" hiện, 409 fallback lo.
    expect(me?.user.hasGroup).toBe(false);
    expect(me?.user.groupId).toBeNull();
    expect(me?.user.groupName).toBeNull();
    expect(me?.user.email).toBeNull();
  });

  it("getCurrentUserAction prefers nested fields when the flat shape carries them", async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      success: true,
      code: 200,
      message: "OK",
      data: {
        id: "u1",
        role: "USER",
        email: "flat@example.com",
        hasGroup: true,
        groupId: "grp_flat",
        groupName: "Cây phẳng",
      },
    } as never);

    const me = await getCurrentUserAction();

    expect(me?.user.hasGroup).toBe(true);
    expect(me?.user.groupId).toBe("grp_flat");
    expect(me?.user.groupName).toBe("Cây phẳng");
    expect(me?.user.email).toBe("flat@example.com");
  });

  it("getCurrentUserAction returns null when the me payload has no id", async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      success: true,
      code: 200,
      message: "OK",
      data: { role: "USER" },
    } as never);

    const me = await getCurrentUserAction();

    expect(me).toBeNull();
  });
});

