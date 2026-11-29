import { render, screen } from "@testing-library/react";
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

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
  usePathname: vi.fn(),
  redirect: vi.fn(),
}));

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUserAction } from "@/modules/auth/auth.actions";
import MediaPage from "./media/page";
import EventsPage from "./events/page";
import ActivityPage from "./activity/page";
import TrashPage from "./trash/page";

const GROUP_ID = "grp_demo";

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(cookies).mockResolvedValue({
    get: vi.fn(() => undefined),
  } as never);
  vi.mocked(getCurrentUserAction).mockResolvedValue(null as never);
});

describe("group tab routes", () => {
  it("media renders placeholder + group id", async () => {
    const ui = await MediaPage({ searchParams: { groupId: GROUP_ID } });
    render(ui as never);
    expect(screen.getByText(new RegExp(GROUP_ID))).toBeInTheDocument();
  });

  it("events renders placeholder + group id", async () => {
    const ui = await EventsPage({ searchParams: { groupId: GROUP_ID } });
    render(ui as never);
    expect(screen.getByText(new RegExp(GROUP_ID))).toBeInTheDocument();
  });

  it("trash renders placeholder + group id", async () => {
    const ui = await TrashPage({ searchParams: { groupId: GROUP_ID } });
    render(ui as never);
    expect(screen.getByText(new RegExp(GROUP_ID))).toBeInTheDocument();
  });

  it("redirects to /invite when no tree", async () => {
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

    await MediaPage({ searchParams: {} });
    expect(redirect).toHaveBeenCalledWith("/invite");
  });

  it("activity redirects VIEWER to tree", async () => {
    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn((name: string) =>
        name === "access_token" ? { value: "mock.viewer" } : undefined,
      ),
    } as never);
    vi.mocked(getCurrentUserAction).mockResolvedValue({
      user: {
        id: "v1",
        email: "viewer@example.com",
        hasGroup: true,
        groupId: GROUP_ID,
        groupName: "G",
        groupRole: "VIEWER",
      },
    } as never);

    await ActivityPage({ searchParams: { groupId: GROUP_ID } });
    expect(redirect).toHaveBeenCalledWith(`/group?groupId=${GROUP_ID}`);
  });

  it("activity renders for non-viewer", async () => {
    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn(() => undefined),
    } as never);
    const ui = await ActivityPage({ searchParams: { groupId: GROUP_ID } });
    render(ui as never);
    expect(screen.getByText(new RegExp(GROUP_ID))).toBeInTheDocument();
  });
});

