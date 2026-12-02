import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-redux", () => ({
  useDispatch: () => vi.fn(),
  useSelector: (selector: (state: unknown) => unknown) =>
    selector({ user: { profile: null } }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("./components/forms/update-user", () => ({
  default: () => <div data-testid={"update-user-form"} />,
}));

vi.mock("@/app/user/_components/delete-account-card", () => ({
  default: () => <div data-testid={"delete-account-card"} />,
}));

import { TooltipProvider } from "@/components/ui/tooltip";
import ProfileContent from "./profile-content";

const profileData = {
  id: "user-1",
  email: "nguyenvana@example.com",
  userProfile: {
    fullName: "Nguyễn Văn A",
  },
  groups: 2,
  invites: 3,
};

describe("ProfileContent", () => {
  it("renders restyled profile sections in Vietnamese", () => {
    const { container } = render(
      <TooltipProvider>
        <ProfileContent data={profileData} />
      </TooltipProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "Hồ sơ cá nhân" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Tài khoản")).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "Thông tin chung" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Bảo mật" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Lời mời" })).toBeInTheDocument();
    expect(screen.getByText("Tóm tắt hoạt động")).toBeInTheDocument();
    expect(screen.getByTestId("update-user-form")).toBeInTheDocument();
    expect(screen.getByTestId("delete-account-card")).toBeInTheDocument();
    expect(container.innerHTML).not.toContain("/share");
  });
});
