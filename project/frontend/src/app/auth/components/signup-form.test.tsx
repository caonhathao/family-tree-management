import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
}));

vi.mock("@/modules/auth/auth.actions", () => ({
  registerAction: vi.fn(),
  loginGoogleAction: vi.fn(),
}));

vi.mock("@/modules/group-family/group-family.actions", () => ({
  getInviteGroupInfoAction: vi.fn(),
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
import { registerAction } from "@/modules/auth/auth.actions";
import { getInviteGroupInfoAction } from "@/modules/group-family/group-family.actions";
import { Toaster } from "@/components/shared/toast";
import { SignupForm } from "./signup-form";

const VALID = {
  fullName: "Nguyễn Văn A",
  email: "a@example.com",
  password: "MatkhauMoi123!",
  confirmPassword: "MatkhauMoi123!",
};

describe("SignupForm", () => {
  const push = vi.fn();

  const fillForm = () => {
    fireEvent.change(screen.getByLabelText("Họ và tên"), {
      target: { value: VALID.fullName },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: VALID.email },
    });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), {
      target: { value: VALID.password },
    });
    fireEvent.change(screen.getByLabelText("Xác nhận mật khẩu"), {
      target: { value: VALID.confirmPassword },
    });
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ push } as never);
    vi.mocked(getInviteGroupInfoAction).mockResolvedValue({
      groupName: "Nhà họ Nguyễn – Trần",
    } as never);
    vi.mocked(registerAction).mockResolvedValue({
      success: true,
      message: "Register successfully",
    } as never);
  });

  it("renders the verbatim signup copy", () => {
    render(<SignupForm />);

    expect(screen.getByText("Tạo tài khoản mới")).toBeInTheDocument();
    expect(
      screen.getByText("Bắt đầu với một tài khoản Gia phả"),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Họ và tên")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Mật khẩu")).toBeInTheDocument();
    expect(screen.getByLabelText("Xác nhận mật khẩu")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tạo tài khoản" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Đã có tài khoản?")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Đăng nhập" }),
    ).toBeInTheDocument();
  });

  it("toggles password visibility with the Hiện mật khẩu aria-label", () => {
    render(<SignupForm />);

    const password = screen.getByLabelText("Mật khẩu");
    expect(password).toHaveAttribute("type", "password");

    fireEvent.click(screen.getByRole("button", { name: "Hiện mật khẩu" }));
    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute("type", "text");
  });

  it("changes the submit label when an invite token is present", () => {
    render(<SignupForm token={"inv_9c41f2"} />);
    expect(
      screen.getByRole("button", { name: "Tạo tài khoản và tham gia" }),
    ).toBeInTheDocument();
  });

  it("shows the group name banner when an invite token is present", async () => {
    render(<SignupForm token={"inv_9c41f2"} />);

    await waitFor(() =>
      expect(
        screen.getByText(/Sau khi tạo tài khoản, bạn sẽ vào thẳng nhóm/),
      ).toBeInTheDocument(),
    );
  });

  it("hides the Google button when hideGoogle is set", () => {
    render(<SignupForm hideGoogle />);
    expect(
      screen.queryByRole("button", { name: "Sign in with Google" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId("google-provider")).not.toBeInTheDocument();
  });

  it("shows the Google button when hideGoogle is not set", () => {
    render(<SignupForm />);
    expect(
      screen.getByRole("button", { name: "Sign in with Google" }),
    ).toBeInTheDocument();
  });

  it("keeps the token in the footer login link", () => {
    render(<SignupForm callback={"/invite"} token={"inv_9c41f2"} />);

    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(push).toHaveBeenCalledWith(
      "/auth?mode=login&callbackUrl=%2Finvite&token=inv_9c41f2",
    );
  });

  it("keeps the token in the footer login link without a callback", () => {
    render(<SignupForm token={"inv_9c41f2"} />);

    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(push).toHaveBeenCalledWith("/auth?mode=login&token=inv_9c41f2");
  });

  it("prefill success without token links to Tạo cây gia phả (/invite)", async () => {
    const { container } = render(<SignupForm />);
    fillForm();
    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(registerAction).toHaveBeenCalledWith(VALID, undefined),
    );
    await waitFor(() =>
      expect(screen.getByText("Tạo cây gia phả")).toHaveAttribute(
        "href",
        "/invite",
      ),
    );
    await waitFor(() =>
      expect(Toaster).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Đã tạo tài khoản",
          description: "Tiếp theo, tạo cây gia phả của riêng bạn.",
        }),
      ),
    );
  });

  it("prefill success with token toasts Đã vào nhóm and links to the group tree", async () => {
    vi.mocked(registerAction).mockResolvedValue({
      success: true,
      message: "Register successfully",
      groupId: "grp_demo",
    } as never);

    const { container } = render(<SignupForm token={"inv_9c41f2"} />);
    fillForm();
    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(registerAction).toHaveBeenCalledWith(VALID, "inv_9c41f2"),
    );
    await waitFor(() =>
      expect(Toaster).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Đã vào nhóm" }),
      ),
    );
    await waitFor(() =>
      expect(screen.getByText("Vào cây gia phả của nhóm")).toHaveAttribute(
        "href",
        "/group?groupId=grp_demo",
      ),
    );
  });

  it("shows the expired invite banner and keeps submit disabled afterwards", async () => {
    vi.mocked(registerAction).mockResolvedValue({
      success: false,
      code: 404,
      message: "Link mời không còn hiệu lực",
      errors: { token: ["INVITE_EXPIRED"] },
    } as never);

    const { container } = render(<SignupForm token={"inv_old"} />);
    fillForm();
    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(
        screen.getByText("Link mời không còn hiệu lực"),
      ).toBeInTheDocument(),
    );
    // Submit vẫn khoá sau khi link hết hạn (label có thể đang ở trạng thái
    // "Đang tạo tài khoản" trong lúc transition chưa settle).
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /Tạo tài khoản/ }),
      ).toBeDisabled(),
    );
  });
});

