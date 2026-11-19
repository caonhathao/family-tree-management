import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/modules/user/user.actions", () => ({
  getUserDetailAction: vi.fn(),
  UpdateUserInfoAction: vi.fn(),
  updateUserAction: vi.fn(),
}));

vi.mock("@/components/shared/toast", () => ({
  Toaster: vi.fn(),
}));

import {
  getUserDetailAction,
  UpdateUserInfoAction,
  updateUserAction,
} from "@/modules/user/user.actions";
import { AccountCard } from "./account-card";

const mockUser = {
  id: "u1",
  email: "ha.nguyen@example.com",
  userProfile: {
    fullName: "Nguyễn Thanh Hà",
    avatar: "https://example.com/avatar.jpg",
  },
  groups: 1,
  invites: 0,
};

describe("AccountCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(UpdateUserInfoAction).mockResolvedValue({
      id: "u1",
      email: "ha.nguyen@example.com",
      userProfile: {
        fullName: "Nguyễn Thanh Hà",
        avatar: "https://example.com/avatar.jpg",
      },
    } as never);
    vi.mocked(updateUserAction).mockResolvedValue({
      id: "u1",
      email: "ha.nguyen@example.com",
      userProfile: {
        fullName: "Nguyễn Thanh Hà",
        avatar: "https://example.com/avatar.jpg",
      },
    } as never);
  });

  it("renders name and email", () => {
    render(<AccountCard data={mockUser as never} />);

    expect(screen.getByText("Nguyễn Thanh Hà")).toBeInTheDocument();
    expect(screen.getByText("ha.nguyen@example.com")).toBeInTheDocument();
  });

  it("allows editing the display name", () => {
    render(<AccountCard data={mockUser as never} />);

    const input = screen.getByLabelText("Tên hiển thị");
    fireEvent.change(input, { target: { value: "Tên mới" } });

    expect(input).toHaveValue("Tên mới");
  });

  it("calls the update action on save", async () => {
    render(<AccountCard data={mockUser as never} />);

    fireEvent.change(screen.getByLabelText("Tên hiển thị"), {
      target: { value: "Tên mới" },
    });
    fireEvent.click(screen.getByRole("button", { name: /lưu/i }));

    await waitFor(() =>
      expect(UpdateUserInfoAction).toHaveBeenCalledWith("u1", {
        fullName: "Tên mới",
      }),
    );
  });

  it("renders an avatar change button", () => {
    render(<AccountCard data={mockUser as never} />);

    expect(
      screen.getByRole("button", { name: /đổi ảnh/i }),
    ).toBeInTheDocument();
  });

  it("renders a password link to /user/secure", () => {
    render(<AccountCard data={mockUser as never} />);

    expect(screen.getByRole("link", { name: /mật khẩu/i })).toHaveAttribute(
      "href",
      "/user/secure",
    );
  });

  it("renders the avatar banner", () => {
    render(<AccountCard data={mockUser as never} />);

    expect(
      screen.getByText(/không làm đổi ảnh đã ghim trên cây/i),
    ).toBeInTheDocument();
  });
});

