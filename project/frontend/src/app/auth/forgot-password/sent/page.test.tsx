import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
}));

vi.mock("@/modules/auth/auth.actions", () => ({
  forgotPasswordAction: vi.fn(),
}));

vi.mock("@/components/shared/toast", () => ({
  Toaster: vi.fn(),
}));

import { useRouter, useSearchParams } from "next/navigation";
import { forgotPasswordAction } from "@/modules/auth/auth.actions";
import { Toaster } from "@/components/shared/toast";
import ForgotPasswordSentPage from "./page";

describe("ForgotPasswordSentPage", () => {
  const push = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ push } as never);
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams("email=tester%40example.com") as never,
    );
    vi.mocked(forgotPasswordAction).mockResolvedValue({} as never);
  });

  it("renders verbatim copy and email from search param", () => {
    render(<ForgotPasswordSentPage />);
    expect(screen.getByText("Đã gửi link")).toBeInTheDocument();
    expect(screen.getByText("Kiểm tra hộp thư của bạn")).toBeInTheDocument();
    const banner = screen.getByText(/Nếu email này đã đăng ký/).closest("div");
    expect(banner?.textContent?.replace(/\s+/g, " ").trim()).toBe(
      "Nếu email này đã đăng ký, bạn sẽ nhận được link đặt lại mật khẩu trong vài phút. Câu trả lời này giống nhau dù email có tồn tại hay không.",
    );
    expect(screen.getByText("Email vừa dùng")).toBeInTheDocument();
    expect(screen.getByText("tester@example.com")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Gửi lại" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Về đăng nhập" }),
    ).toBeInTheDocument();
  });

  it("resend invokes forgotPasswordAction and toasts Đã gửi", async () => {
    render(<ForgotPasswordSentPage />);
    fireEvent.click(screen.getByRole("button", { name: "Gửi lại" }));
    await waitFor(() =>
      expect(forgotPasswordAction).toHaveBeenCalledWith({
        email: "tester@example.com",
      }),
    );
    await waitFor(() =>
      expect(Toaster).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Đã gửi" }),
      ),
    );
  });

  it("navigates to login", () => {
    render(<ForgotPasswordSentPage />);
    fireEvent.click(screen.getByRole("button", { name: "Về đăng nhập" }));
    expect(push).toHaveBeenCalledWith("/auth?mode=login");
  });

  it("renders decoded email as text (no XSS)", () => {
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams("email=%3Cscript%3Ealert(1)%3C%2Fscript%3E") as never,
    );
    render(<ForgotPasswordSentPage />);
    expect(screen.getByText("<script>alert(1)</script>")).toBeInTheDocument();
  });
});

