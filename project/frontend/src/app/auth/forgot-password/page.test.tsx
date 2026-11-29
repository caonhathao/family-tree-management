import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
}));

vi.mock("@/modules/auth/auth.actions", () => ({
  forgotPasswordAction: vi.fn(),
}));

import { useRouter } from "next/navigation";
import { forgotPasswordAction } from "@/modules/auth/auth.actions";
import ForgotPasswordPage from "./page";

describe("ForgotPasswordPage", () => {
  const push = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ push } as never);
    vi.mocked(forgotPasswordAction).mockResolvedValue({
      success: true,
    } as never);
  });

  it("renders verbatim copy", () => {
    render(<ForgotPasswordPage />);
    expect(screen.getByText("Quên mật khẩu")).toBeInTheDocument();
    expect(
      screen.getByText("Nhập email, ta sẽ gửi link đặt lại mật khẩu"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Không nhớ email? Liên hệ chủ nhóm để được giúp."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Gửi link đặt lại mật khẩu" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Về đăng nhập" }),
    ).toBeInTheDocument();
  });

  it("navigates to login when clicking back link", () => {
    render(<ForgotPasswordPage />);
    fireEvent.click(screen.getByRole("button", { name: "Về đăng nhập" }));
    expect(push).toHaveBeenCalledWith("/auth?mode=login");
  });

  it("submits and redirects to sent page with encoded email", async () => {
    render(<ForgotPasswordPage />);
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "a@b.com" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Gửi link đặt lại mật khẩu" }),
    );
    await waitFor(() =>
      expect(forgotPasswordAction).toHaveBeenCalledWith({ email: "a@b.com" }),
    );
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith(
        "/auth/forgot-password/sent?email=a%40b.com",
      ),
    );
  });
});

