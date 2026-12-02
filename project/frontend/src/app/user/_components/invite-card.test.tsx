import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/modules/invite/invite.actions", () => ({
  CreateInviteLinkAction: vi.fn(),
}));

import { CreateInviteLinkAction } from "@/modules/invite/invite.actions";
import { InviteCard } from "./invite-card";

describe("InviteCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(CreateInviteLinkAction).mockResolvedValue({
      token: "inv_123",
      expiresAt: "2026-11-23T00:00:00.000Z",
      inviteUrl: "/invite?token=inv_123",
    } as never);
  });

  it("renders create link button for non-viewer", () => {
    render(<InviteCard groupId={"g1"} role={"EDITOR"} />);
    expect(
      screen.getByRole("button", { name: /tạo link mời/i }),
    ).toBeInTheDocument();
  });

  it("renders active invite card with Vietnamese copy and preserved test ids", () => {
    render(<InviteCard groupId={"g1"} role={"EDITOR"} />);

    expect(screen.getByTestId("invite-card")).toBeInTheDocument();
    expect(screen.getByTestId("create-invite-button")).toBeInTheDocument();
    expect(screen.getByText("Lời mời")).toBeInTheDocument();
    expect(screen.getByText("Mời thành viên")).toBeInTheDocument();
    expect(screen.getByText("Chưa tạo link")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /tạo link mời/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Hạn dùng")).toBeInTheDocument();
    expect(screen.getByText("7 ngày")).toBeInTheDocument();
    expect(screen.getByTestId("invite-expiry")).toHaveTextContent(
      /link hết hạn sau 7 ngày/i,
    );
    expect(screen.queryByText(/read-only/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /thu hồi|revoke/i }),
    ).not.toBeInTheDocument();
  });

  it("does not render create button for viewer", () => {
    render(<InviteCard groupId={"g1"} role={"VIEWER"} />);
    expect(
      screen.queryByRole("button", { name: /tạo link mời/i }),
    ).not.toBeInTheDocument();
  });

  it("labels the token field as Mã mời without changing copied value", () => {
    render(<InviteCard groupId={"g1"} role={"EDITOR"} token={"inv_123"} />);

    expect(screen.getByText("Mã mời")).toBeInTheDocument();
    expect(screen.queryByText("Đường dẫn mời")).not.toBeInTheDocument();
    expect(screen.getByTestId("invite-token")).toHaveValue("inv_123");
  });

  it("hides create hint and expiry claim for viewer", () => {
    render(<InviteCard groupId={"g1"} role={"VIEWER"} />);

    expect(
      screen.getByText("Bạn không có quyền tạo link mời."),
    ).toBeInTheDocument();
    expect(screen.getByText("Chưa tạo link")).toBeInTheDocument();
    expect(screen.queryByText(/Bấm/)).not.toBeInTheDocument();
    expect(screen.queryByText("Hạn dùng")).not.toBeInTheDocument();
    expect(screen.queryByTestId("invite-expiry")).not.toBeInTheDocument();
  });

  it("creates invite and shows token", async () => {
    render(<InviteCard groupId={"g1"} role={"EDITOR"} />);
    fireEvent.click(screen.getByRole("button", { name: /tạo link mời/i }));

    await waitFor(() => expect(CreateInviteLinkAction).toHaveBeenCalled());
    await waitFor(() =>
      expect(screen.getByTestId("invite-token")).toHaveValue("inv_123"),
    );
  });

  it("renders copy button", async () => {
    render(<InviteCard groupId={"g1"} role={"EDITOR"} />);
    fireEvent.click(screen.getByRole("button", { name: /tạo link mời/i }));
    await waitFor(() =>
      expect(screen.getByTestId("copy-invite-button")).toBeInTheDocument(),
    );
  });

  it("renders preview link", async () => {
    render(<InviteCard groupId={"g1"} role={"EDITOR"} />);
    fireEvent.click(screen.getByRole("button", { name: /tạo link mời/i }));
    await waitFor(() =>
      expect(screen.getByTestId("invite-preview-link")).toBeInTheDocument(),
    );
  });

  it("renders expiry note", async () => {
    render(<InviteCard groupId={"g1"} role={"EDITOR"} />);
    fireEvent.click(screen.getByRole("button", { name: /tạo link mời/i }));
    await waitFor(() =>
      expect(screen.getByTestId("invite-expiry")).toHaveTextContent(/hết hạn/i),
    );
  });
});
