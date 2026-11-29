import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
}));

vi.mock("@/modules/auth/auth.actions", () => ({
  loginBaseAction: vi.fn(),
  loginGoogleAction: vi.fn(),
}));

vi.mock("@/components/shared/toast", () => ({
  Toaster: vi.fn(),
}));

vi.mock("@react-oauth/google", () => ({
  GoogleOAuthProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid={"google-provider"}>{children}</div>
  ),
  GoogleLogin: () => <button type={"button"}>Sign in with Google</button>,
}));

import { useRouter } from "next/navigation";
import { loginBaseAction } from "@/modules/auth/auth.actions";
import { LoginForm } from "./login-form";

describe("LoginForm", () => {
  const push = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ push } as never);
    vi.mocked(loginBaseAction).mockResolvedValue({
      success: true,
      message: "Login successfully",
    } as never);
  });

  it("renders the verbatim login copy", () => {
    render(<LoginForm />);

    expect(screen.getByText("Đăng nhập vào tài khoản")).toBeInTheDocument();
    expect(
      screen.getByText("Điền thông tin đăng nhập vào bên dưới để tiếp tục"),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Mật khẩu")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Quên mật khẩu?" }),
    ).toHaveAttribute("href", "/auth/forgot-password");
    expect(
      screen.getByRole("button", { name: "Đăng nhập" }),
    ).toBeInTheDocument();
    expect(screen.getByText("hoặc")).toBeInTheDocument();
    expect(screen.getByText("Chưa có tài khoản?")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Đăng ký ngay" }),
    ).toBeInTheDocument();
  });

  it("toggles password visibility with the Hiện mật khẩu aria-label", () => {
    render(<LoginForm />);

    const password = screen.getByLabelText("Mật khẩu");
    expect(password).toHaveAttribute("type", "password");

    const toggle = screen.getByRole("button", { name: "Hiện mật khẩu" });
    fireEvent.click(toggle);
    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute("type", "text");
  });

  it("shows field errors for invalid email and short password", async () => {
    const { container } = render(<LoginForm />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "khong-hop-le" },
    });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), {
      target: { value: "short" },
    });
    // `fireEvent.submit` bỏ qua native HTML5 validation của jsdom
    // (input type="email" chặn submit trước khi react-hook-form validate).
    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(screen.getByText("Email không hợp lệ")).toBeInTheDocument(),
    );
    expect(screen.getByText("Mật khẩu tối thiểu 8 ký tự")).toBeInTheDocument();
  });

  it("shows the generic 401 copy without revealing whether the email exists", async () => {
    vi.mocked(loginBaseAction).mockResolvedValue({
      success: false,
      code: 401,
      message: "Email hoặc mật khẩu không đúng",
    } as never);

    render(<LoginForm />);
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "khong-ton-tai@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), {
      target: { value: "MatkhauMoi123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    await waitFor(() =>
      expect(
        screen.getByText("Email hoặc mật khẩu không đúng"),
      ).toBeInTheDocument(),
    );
    // The same generic copy is used regardless of the cause.
    expect(
      screen.queryByText(/không tồn tại|không được đăng ký/i),
    ).not.toBeInTheDocument();
  });

  it("shows the generic copy when the action throws", async () => {
    vi.mocked(loginBaseAction).mockRejectedValue(
      new Error("Email hoặc mật khẩu không đúng"),
    );

    render(<LoginForm />);
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "a@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), {
      target: { value: "MatkhauMoi123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    await waitFor(() =>
      expect(
        screen.getByText("Email hoặc mật khẩu không đúng"),
      ).toBeInTheDocument(),
    );
  });

  it("renders the invite token banner when a token is present", () => {
    render(<LoginForm token={"inv_9c41f2"} />);

    const banner = screen
      .getByText(/Đăng nhập xong bạn sẽ vào thẳng nhóm của người mời/)
      .closest("div");
    expect(banner?.textContent?.replace(/\s+/g, " ").trim()).toBe(
      "Đăng nhập xong bạn sẽ vào thẳng nhóm của người mời, không tạo cây riêng.",
    );
  });

  it("does not render the token banner without a token", () => {
    render(<LoginForm />);
    expect(
      screen.queryByText(/Đăng nhập xong bạn sẽ vào thẳng nhóm/),
    ).not.toBeInTheDocument();
  });

  it("hides the Google button when hideGoogle is set", () => {
    render(<LoginForm hideGoogle />);
    expect(
      screen.queryByRole("button", { name: "Sign in with Google" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId("google-provider")).not.toBeInTheDocument();
  });

  it("shows the Google button when hideGoogle is not set", () => {
    render(<LoginForm />);
    expect(
      screen.getByRole("button", { name: "Sign in with Google" }),
    ).toBeInTheDocument();
  });

  it("keeps the token in the footer register link", () => {
    render(<LoginForm callback={"/invite"} token={"inv_9c41f2"} />);

    fireEvent.click(screen.getByRole("button", { name: "Đăng ký ngay" }));

    expect(push).toHaveBeenCalledWith(
      "/auth?mode=register&callbackUrl=%2Finvite&token=inv_9c41f2",
    );
  });

  it("keeps the token in the footer register link without a callback", () => {
    render(<LoginForm token={"inv_9c41f2"} />);

    fireEvent.click(screen.getByRole("button", { name: "Đăng ký ngay" }));

    expect(push).toHaveBeenCalledWith("/auth?mode=register&token=inv_9c41f2");
  });
});

