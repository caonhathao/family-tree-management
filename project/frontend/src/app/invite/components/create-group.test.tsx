import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
}));

vi.mock("@/modules/group-family/group-family.actions", () => ({
  createGroupFamilyAction: vi.fn(),
}));

vi.mock("@/components/shared/toast", () => ({
  Toaster: vi.fn(),
}));

import { useRouter } from "next/navigation";
import { createGroupFamilyAction } from "@/modules/group-family/group-family.actions";
import { CreateGroup } from "./create-group";

describe("CreateGroup", () => {
  const push = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ push } as never);
  });

  it("routes into the new group on success", async () => {
    vi.mocked(createGroupFamilyAction).mockResolvedValue({
      id: "grp_1",
      name: "Nhà mới",
      role: "OWNER",
    } as never);

    render(<CreateGroup />);
    fireEvent.change(screen.getByLabelText("Tên nhóm"), {
      target: { value: "Nhà mới" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Tạo nhóm và vào cây" }),
    );

    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/group?groupId=grp_1"),
    );
  });

  it("routes into the existing tree on a 409 one-tree conflict", async () => {
    vi.mocked(createGroupFamilyAction).mockResolvedValue({
      success: false,
      code: 409,
      message: "Tài khoản đã có cây gia phả",
      data: {
        existingGroupId: "grp_demo",
        existingGroupName: "Nhà họ Nguyễn – Trần",
      },
      errors: { group: ["ONE_TREE_PER_ACCOUNT"] },
    } as never);

    render(<CreateGroup />);
    fireEvent.change(screen.getByLabelText("Tên nhóm"), {
      target: { value: "Nhà mới" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Tạo nhóm và vào cây" }),
    );

    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/group?groupId=grp_demo"),
    );
  });

  it("shows an error toast for a non-conflict failure", async () => {
    vi.mocked(createGroupFamilyAction).mockResolvedValue({
      success: false,
      code: 400,
      message: "Tên nhóm không hợp lệ",
    } as never);

    render(<CreateGroup />);
    fireEvent.change(screen.getByLabelText("Tên nhóm"), {
      target: { value: "Nhà mới" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Tạo nhóm và vào cây" }),
    );

    await waitFor(() => expect(push).not.toHaveBeenCalled());
  });
});

