import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
}));

vi.mock("@/modules/auth/auth.actions", () => ({
  resetPasswordAction: vi.fn(),
}));

vi.mock("@/components/shared/toast", () => ({
  Toaster: vi.fn(),
}));

import { useRouter, useSearchParams } from "next/navigation";

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}
import { resetPasswordAction } from "@/modules/auth/auth.actions";
import { Toaster } from "@/components/shared/toast";
import ResetPasswordPage from "./page";

describe("ResetPasswordPage", () => {
  const push = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ push } as never);
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams("token=valid-token") as never,
    );
    vi.mocked(resetPasswordAction).mockResolvedValue({
      success: true,
    } as never);
  });

  it("renders verbatim copy", () => {
    render(<ResetPasswordPage />);
    expect(screen.getAllByText("Đặt mật khẩu mới").length).toBeGreaterThan(0);
    expect(
      screen.getByText("Chọn mật khẩu mới cho tài khoản"),
    ).toBeInTheDocument();
    const banner = screen.getByText(/Đổi mật khẩu sẽ khiến bạn/).closest("div");
    expect(banner?.textContent?.replace(/\s+/g, " ").trim()).toBe(
      "Đổi mật khẩu sẽ khiến bạn bị đăng xuất khỏi mọi thiết bị, kể cả những thiết bị đang dùng cây này.",
    );
    expect(screen.getByLabelText("Mật khẩu mới")).toBeInTheDocument();
    expect(screen.getByLabelText("Nhập lại mật khẩu mới")).toBeInTheDocument();
    expect(
      screen.getByText("Tôi hiểu mình sẽ phải đăng nhập lại ở mọi thiết bị"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Đặt mật khẩu mới" }),
    ).toBeDisabled();
  });

  it("keeps submit disabled until ack checked and form valid", async () => {
    render(<ResetPasswordPage />);
    const password = screen.getByLabelText("Mật khẩu mới");
    const confirm = screen.getByLabelText("Nhập lại mật khẩu mới");
    fireEvent.change(password, { target: { value: "MatkhauMoi123!" } });
    fireEvent.change(confirm, { target: { value: "MatkhauMoi123!" } });
    const submit = screen.getByRole("button", { name: "Đặt mật khẩu mới" });
    // ack unchecked → still disabled
    expect(submit).toBeDisabled();
    // check ack
    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);
    await waitFor(() => expect(submit).not.toBeDisabled());
  });

  it("shows mismatch error", async () => {
    render(<ResetPasswordPage />);
    fireEvent.change(screen.getByLabelText("Mật khẩu mới"), {
      target: { value: "MatkhauMoi123!" },
    });
    fireEvent.change(screen.getByLabelText("Nhập lại mật khẩu mới"), {
      target: { value: "different1" },
    });
    await waitFor(() =>
      expect(
        screen.getByText("Mật khẩu nhập lại không khớp"),
      ).toBeInTheDocument(),
    );
  });

  it("successful reset toasts and shows login link", async () => {
    render(<ResetPasswordPage />);
    fireEvent.change(screen.getByLabelText("Mật khẩu mới"), {
      target: { value: "MatkhauMoi123!" },
    });
    fireEvent.change(screen.getByLabelText("Nhập lại mật khẩu mới"), {
      target: { value: "MatkhauMoi123!" },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Đặt mật khẩu mới" }),
      ).not.toBeDisabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Đặt mật khẩu mới" }));
    await waitFor(() =>
      expect(resetPasswordAction).toHaveBeenCalledWith({
        password: "MatkhauMoi123!",
        token: "valid-token",
      }),
    );
    await waitFor(() =>
      expect(Toaster).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Đã đổi mật khẩu",
          description: "Bạn đã bị đăng xuất khỏi mọi thiết bị.",
        }),
      ),
    );
    const link = await screen.findByRole("button", {
      name: "Đăng nhập với mật khẩu mới",
    });
    fireEvent.click(link);
    expect(push).toHaveBeenCalledWith("/auth?mode=login");
  });

  it("invalid token shows danger banner and only back to login", async () => {
    vi.mocked(resetPasswordAction).mockResolvedValue({
      success: false,
      code: 400,
      errors: { token: ["RESET_TOKEN_INVALID"] },
    } as never);
    render(<ResetPasswordPage />);
    fireEvent.change(screen.getByLabelText("Mật khẩu mới"), {
      target: { value: "MatkhauMoi123!" },
    });
    fireEvent.change(screen.getByLabelText("Nhập lại mật khẩu mới"), {
      target: { value: "MatkhauMoi123!" },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Đặt mật khẩu mới" }),
      ).not.toBeDisabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Đặt mật khẩu mới" }));
    await waitFor(() =>
      expect(
        screen.getByText("Link đặt lại không hợp lệ hoặc đã hết hạn."),
      ).toBeInTheDocument(),
    );
    expect(
      screen.getByRole("button", { name: "Về đăng nhập" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Đặt mật khẩu mới" }),
    ).not.toBeInTheDocument();
  });
});

