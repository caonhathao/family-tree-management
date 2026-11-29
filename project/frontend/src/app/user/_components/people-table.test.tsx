import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/modules/group-family/group-family.actions", () => ({
  getDetailGroupAction: vi.fn(),
  updateMemberRoleAction: vi.fn(),
  transferOwnershipAction: vi.fn(),
}));

import {
  getDetailGroupAction,
  updateMemberRoleAction,
  transferOwnershipAction,
} from "@/modules/group-family/group-family.actions";
import { PeopleTable } from "./people-table";

const mockGroup = {
  id: "g1",
  name: "Gia đình Nguyễn",
  groupMembers: [
    { membershipId: "m1", userId: "u1", name: "Nguyễn A", role: "OWNER" },
    { membershipId: "m2", userId: "u2", name: "Trần B", role: "EDITOR" },
    { membershipId: "m3", userId: "u3", name: "Lê C", role: "VIEWER" },
  ],
};

describe("PeopleTable", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getDetailGroupAction).mockResolvedValue(mockGroup as never);
    vi.mocked(updateMemberRoleAction).mockResolvedValue({
      success: true,
    } as never);
    vi.mocked(transferOwnershipAction).mockResolvedValue({
      success: true,
    } as never);
  });

  it("renders people", () => {
    render(<PeopleTable data={mockGroup as never} currentUserId={"u1"} />);

    expect(screen.getByText("Nguyễn A")).toBeInTheDocument();
    expect(screen.getByText("Trần B")).toBeInTheDocument();
    expect(screen.getByText("Lê C")).toBeInTheDocument();
  });

  it("opens role dialog and changes role", async () => {
    render(<PeopleTable data={mockGroup as never} currentUserId={"u1"} />);

    const buttons = screen.getAllByRole("button", { name: /đổi vai trò/i });
    fireEvent.click(buttons[0]);

    const radio = screen.getByRole("radio", { name: /người xem/i });
    fireEvent.click(radio);

    fireEvent.click(screen.getByTestId("role-confirm"));

    await waitFor(() => expect(updateMemberRoleAction).toHaveBeenCalled());
  });

  it("disables role confirm for owner", async () => {
    render(<PeopleTable data={mockGroup as never} currentUserId={"u2"} />);

    const row = screen.getByText("Nguyễn A").closest("tr") as HTMLElement;
    const btn = row.querySelector("button") as HTMLButtonElement;
    fireEvent.click(btn);

    expect(screen.getByTestId("role-confirm")).toBeDisabled();
  });

  it("transfers ownership after ack", async () => {
    render(<PeopleTable data={mockGroup as never} currentUserId={"u1"} />);

    const row = screen.getByText("Trần B").closest("tr") as HTMLElement;
    const transferBtn = Array.from(row.querySelectorAll("button")).find((b) =>
      /chuyển quyền/i.test(b.textContent || ""),
    ) as HTMLButtonElement;
    fireEvent.click(transferBtn);

    const checkbox = screen.getByLabelText(/tôi hiểu/i);
    fireEvent.click(checkbox);

    const confirm = screen.getByTestId("transfer-confirm");
    expect(confirm).not.toBeDisabled();

    fireEvent.click(confirm);

    await waitFor(() => expect(transferOwnershipAction).toHaveBeenCalled());
  });
});

