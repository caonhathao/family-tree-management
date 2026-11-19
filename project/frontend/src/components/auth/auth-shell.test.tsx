import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

import { AuthShell } from "./auth-shell";

describe("AuthShell", () => {
  it("renders greet and back button", () => {
    render(
      <AuthShell mode={"login"} backHref={"/"}>
        <div>child</div>
      </AuthShell>,
    );
    expect(screen.getByText("Chào bạn!")).toBeInTheDocument();
    expect(screen.getByText("Nhập thông tin để tiếp tục")).toBeInTheDocument();
    expect(screen.getByText("‹ Quay lại")).toBeInTheDocument();
  });

  it("signup mode shows signup desc", () => {
    render(
      <AuthShell mode={"signup"} backHref={"/"}>
        <div>child</div>
      </AuthShell>,
    );
    expect(
      screen.getByText("Tạo tài khoản để dựng cây gia phả của riêng bạn"),
    ).toBeInTheDocument();
  });
});

