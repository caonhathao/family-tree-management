import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("next/headers", () => ({
  cookies: vi.fn(),
  headers: vi.fn(async () => ({ get: vi.fn(() => null) })),
}));

vi.mock("@/lib/env/env-config.lib", () => ({
  EnvConfig: { backendApiUrl: "http://localhost:3001", wireframeMocks: true },
}));

vi.mock("@/modules/auth/auth.actions", () => ({
  getCurrentUserAction: vi.fn(),
}));

vi.mock("@/modules/group-family/group-family.actions", () => ({
  getInviteGroupInfoAction: vi.fn(),
  joinGroupAction: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
  redirect: vi.fn(),
}));

import { cookies } from "next/headers";
import { useRouter, useSearchParams, redirect } from "next/navigation";
import { getCurrentUserAction } from "@/modules/auth/auth.actions";
import {
  getInviteGroupInfoAction,
  joinGroupAction,
} from "@/modules/group-family/group-family.actions";
import InvitePage from "./page";

const TOKEN = "inv_9c41f2";
const EXPIRES_AT = "2026-11-21T12:00:00.000Z";

describe("InvitePage", () => {
  const push = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ push } as never);
    vi.mocked(useSearchParams).mockReturnValue(new URLSearchParams() as never);
    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn(() => undefined),
    } as never);
    vi.mocked(getInviteGroupInfoAction).mockResolvedValue({
      inviterName: "Nguyễn Thanh Hà",
      groupName: "Nhà họ Nguyễn – Trần",
      role: "VIEWER",
      expiresAt: EXPIRES_AT,
      groupId: "grp_demo",
    } as never);
    vi.mocked(joinGroupAction).mockResolvedValue({
      groupId: "grp_demo",
    } as never);
    vi.mocked(getCurrentUserAction).mockResolvedValue(null as never);
  });

  it("renders valid invite for logged-out user from response data", async () => {
    const ui = await InvitePage({ searchParams: { token: TOKEN } });
    render(ui as never);

    expect(
      screen.getByText("Nguyễn Thanh Hà mời bạn vào nhóm"),
    ).toBeInTheDocument();
    expect(screen.getByText("Nhà họ Nguyễn – Trần")).toBeInTheDocument();
    expect(screen.getByText("Vai trò khi vào")).toBeInTheDocument();
    expect(screen.getByText("Người xem")).toBeInTheDocument();
    expect(screen.getByText("không sửa được cây")).toBeInTheDocument();
    expect(
      screen.getByText("Bạn có muốn tham gia nhóm này không?"),
    ).toBeInTheDocument();

    const loginLink = screen.getByRole("link", {
      name: "Đăng nhập và tham gia",
    });
    expect(loginLink).toHaveAttribute(
      "href",
      `/auth?mode=login&callbackUrl=${encodeURIComponent(
        `/invite?token=${TOKEN}`,
      )}&token=${TOKEN}`,
    );

    const registerLink = screen.getByRole("link", {
      name: "Đăng ký và tham gia",
    });
    expect(registerLink).toHaveAttribute(
      "href",
      `/auth?mode=register&callbackUrl=${encodeURIComponent(
        `/invite?token=${TOKEN}`,
      )}&token=${TOKEN}`,
    );

    expect(
      screen.getByText(new RegExp(`Link hết hạn: \\d{2}/\\d{2}/\\d{4}`)),
    ).toBeInTheDocument();
  });

  it("renders expired stop screen with no register/tree links", async () => {
    vi.mocked(getInviteGroupInfoAction).mockResolvedValue(null as never);

    const ui = await InvitePage({ searchParams: { token: "inv_old" } });
    render(ui as never);

    expect(screen.getByText("Link mời không còn hiệu lực")).toBeInTheDocument();
    const bodyPara = screen.getByText((_, element) => {
      return (
        element?.tagName === "P" &&
        /Link này đã/.test(element.textContent || "")
      );
    });
    expect(bodyPara.textContent?.replace(/\s+/g, " ").trim()).toBe(
      "Link này đã hết hạn hoặc không tồn tại (bị thu hồi). Nhờ chủ nhóm tạo link mới để vào nhóm.",
    );
    const homeLink = screen.getByRole("link", { name: "Về trang chủ" });
    expect(homeLink).toHaveAttribute("href", "/");

    const links = screen.getAllByRole("link");
    for (const link of links) {
      const href = link.getAttribute("href") || "";
      expect(href).not.toMatch(/\/auth/);
      expect(href).not.toMatch(/\/invite/);
    }
  });

  it("renders real join CTA for logged-in mock session", async () => {
    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn((name: string) =>
        name === "access_token" ? { value: "mock.u1" } : undefined,
      ),
    } as never);
    vi.mocked(getCurrentUserAction).mockResolvedValue({
      user: {
        id: "u1",
        fullName: "Nguyễn Thanh Hà",
        email: "owner_demo@example.com",
        hasGroup: true,
        groupId: "grp_demo",
        groupName: "Nhà họ Nguyễn – Trần",
        groupRole: "OWNER",
      },
    } as never);

    const ui = await InvitePage({ searchParams: { token: TOKEN } });
    render(ui as never);

    const joinButton = screen.getByRole("button", { name: "Tham gia" });
    fireEvent.click(joinButton);

    await waitFor(() => expect(joinGroupAction).toHaveBeenCalledWith(TOKEN));
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/group?groupId=grp_demo"),
    );
  });

  it("resolves the current user through the apiRequest seam (both modes)", async () => {
    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn((name: string) =>
        name === "access_token" ? { value: "mock.u1" } : undefined,
      ),
    } as never);
    vi.mocked(getCurrentUserAction).mockResolvedValue({
      user: {
        id: "u1",
        email: "owner_demo@example.com",
        hasGroup: true,
        groupId: "grp_demo",
        groupName: "Nhà họ Nguyễn – Trần",
      },
    } as never);

    await InvitePage({ searchParams: { token: TOKEN } });

    expect(getCurrentUserAction).toHaveBeenCalled();
  });

  it("renders the one-tree conflict screen when the user already has a group", async () => {
    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn((name: string) =>
        name === "access_token" ? { value: "mock.u1" } : undefined,
      ),
    } as never);
    vi.mocked(getCurrentUserAction).mockResolvedValue({
      user: {
        id: "u1",
        fullName: "Nguyễn Thanh Hà",
        email: "owner_demo@example.com",
        hasGroup: true,
        groupId: "grp_demo",
        groupName: "Nhà họ Nguyễn – Trần",
        groupRole: "OWNER",
      },
    } as never);

    const ui = await InvitePage({ searchParams: {} });
    render(ui as never);

    expect(screen.getByText("Bạn đã có một cây rồi")).toBeInTheDocument();
    expect(
      screen.getByText("Một tài khoản chỉ quản lý được một cây gia phả."),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/owner_demo@example\.com đã là chủ của cây/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Vào cây hiện có của tôi" }),
    ).toBeInTheDocument();
  });

  it("renders the create-group screen when the user has no group", async () => {
    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn((name: string) =>
        name === "access_token" ? { value: "mock.u2" } : undefined,
      ),
    } as never);
    vi.mocked(getCurrentUserAction).mockResolvedValue({
      user: {
        id: "u2",
        email: "demo@example.com",
        hasGroup: false,
        groupId: null,
        groupName: null,
        groupRole: null,
      },
    } as never);

    const ui = await InvitePage({ searchParams: {} });
    render(ui as never);

    expect(screen.getByText("Tạo cây gia phả của bạn")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tạo nhóm và vào cây" }),
    ).toBeInTheDocument();
  });

  it("redirects anonymous no-token visitor to register", async () => {
    await InvitePage({ searchParams: {} });
    expect(redirect).toHaveBeenCalledWith(
      "/auth?mode=register&callbackUrl=/invite",
    );
  });

  it("renders the create-group screen for a logged-in user with the flat real me shape", async () => {
    // Real backend `GET /api/auth/me` trả `{ id, role }` — phẳng, không wrapper
    // `user`, không `hasGroup`. `getCurrentUserAction` chuẩn hoá về shape lồng
    // với `hasGroup: false` → user đã đăng nhập KHÔNG bị coi là anonymous.
    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn((name: string) =>
        name === "access_token" ? { value: "real-access-token" } : undefined,
      ),
    } as never);
    vi.mocked(getCurrentUserAction).mockResolvedValue({
      user: {
        id: "real-u1",
        role: "USER",
        hasGroup: false,
        groupId: null,
        groupName: null,
        email: null,
      },
    } as never);

    const ui = await InvitePage({ searchParams: {} });
    render(ui as never);

    // KHÔNG redirect (user đã đăng nhập) → màn tạo cây hiện.
    expect(redirect).not.toHaveBeenCalled();
    expect(screen.getByText("Tạo cây gia phả của bạn")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tạo nhóm và vào cây" }),
    ).toBeInTheDocument();
  });

  it("renders the conflict screen for a logged-in flat-shape user that reports a group", async () => {
    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn((name: string) =>
        name === "access_token" ? { value: "real-access-token" } : undefined,
      ),
    } as never);
    vi.mocked(getCurrentUserAction).mockResolvedValue({
      user: {
        id: "real-u1",
        role: "USER",
        hasGroup: true,
        groupId: "grp_real",
        groupName: "Nhà họ Thực",
        email: "real@example.com",
      },
    } as never);

    const ui = await InvitePage({ searchParams: {} });
    render(ui as never);

    expect(screen.getByText("Bạn đã có một cây rồi")).toBeInTheDocument();
    expect(
      screen.getByText(/real@example\.com đã là chủ của cây/),
    ).toBeInTheDocument();
  });
});

