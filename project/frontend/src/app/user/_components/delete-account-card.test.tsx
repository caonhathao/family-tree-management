import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/modules/auth/auth.actions", () => ({
  deleteAccountAction: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
}));

vi.mock("@/components/shared/toast", () => ({
  Toaster: vi.fn(),
}));

import { deleteAccountAction } from "@/modules/auth/auth.actions";
import { useRouter } from "next/navigation";
import { DeleteAccountCard } from "./delete-account-card";

describe("DeleteAccountCard", () => {
  const push = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ push } as never);
    vi.mocked(deleteAccountAction).mockResolvedValue({
      success: true,
    } as never);
  });

  it("disables button until exact phrase", () => {
    render(<DeleteAccountCard />);

    const button = screen.getByRole("button", { name: /xóa tài khoản/i });
    expect(button).toBeDisabled();

    fireEvent.change(screen.getByPlaceholderText("XOACUATKHOAN"), {
      target: { value: "XOACUATKHOAN" },
    });

    expect(button).not.toBeDisabled();
  });

  it("calls delete action on submit", async () => {
    render(<DeleteAccountCard />);

    fireEvent.change(screen.getByPlaceholderText("XOACUATKHOAN"), {
      target: { value: "XOACUATKHOAN" },
    });
    fireEvent.click(screen.getByRole("button", { name: /xóa tài khoản/i }));

    await waitFor(() => expect(deleteAccountAction).toHaveBeenCalled());
  });

  it("redirects to / on success", async () => {
    render(<DeleteAccountCard />);

    fireEvent.change(screen.getByPlaceholderText("XOACUATKHOAN"), {
      target: { value: "XOACUATKHOAN" },
    });
    fireEvent.click(screen.getByRole("button", { name: /xóa tài khoản/i }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
  });
});

