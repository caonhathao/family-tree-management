import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
}));

vi.mock("@/modules/group-family/group-family.actions", () => ({
  joinGroupAction: vi.fn(),
}));

import { useRouter } from "next/navigation";
import { joinGroupAction } from "@/modules/group-family/group-family.actions";
import { JoinCard } from "./join-card";

const TOKEN = "inv_9c41f2";

describe("JoinCard", () => {
  const push = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ push } as never);
    vi.mocked(joinGroupAction).mockResolvedValue({
      groupId: "grp_demo",
    } as never);
  });

  it("pushes to the group tree on success", async () => {
    render(<JoinCard token={TOKEN} />);

    fireEvent.click(screen.getByRole("button", { name: "Tham gia" }));

    await waitFor(() => expect(joinGroupAction).toHaveBeenCalledWith(TOKEN));
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/group?groupId=grp_demo"),
    );
  });

  it("renders a danger banner when the action returns null", async () => {
    vi.mocked(joinGroupAction).mockResolvedValue(null as never);

    render(<JoinCard token={TOKEN} />);
    fireEvent.click(screen.getByRole("button", { name: "Tham gia" }));

    await waitFor(() =>
      expect(screen.getAllByText("Không vào được nhóm").length).toBeGreaterThan(
        0,
      ),
    );
    expect(
      screen.getByText("Không thể tham gia nhóm lúc này"),
    ).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("renders a danger banner with the action message on an error envelope", async () => {
    vi.mocked(joinGroupAction).mockResolvedValue({
      success: false,
      code: 400,
      message: "Bạn đã là thành viên của nhóm này",
    } as never);

    render(<JoinCard token={TOKEN} />);
    fireEvent.click(screen.getByRole("button", { name: "Tham gia" }));

    await waitFor(() =>
      expect(screen.getAllByText("Không vào được nhóm").length).toBeGreaterThan(
        0,
      ),
    );
    expect(
      screen.getByText("Bạn đã là thành viên của nhóm này"),
    ).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("renders the expired copy for a 404 response", async () => {
    vi.mocked(joinGroupAction).mockResolvedValue({
      success: false,
      code: 404,
      message: "Link mời không còn hiệu lực",
      errors: { token: ["INVITE_EXPIRED"] },
    } as never);

    render(<JoinCard token={TOKEN} />);
    fireEvent.click(screen.getByRole("button", { name: "Tham gia" }));

    await waitFor(() =>
      expect(screen.getAllByText("Không vào được nhóm").length).toBeGreaterThan(
        0,
      ),
    );
    expect(screen.getByText("Link mời không còn hiệu lực")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("renders the expired copy when the action throws a 404", async () => {
    vi.mocked(joinGroupAction).mockRejectedValue(
      Object.assign(new Error("Not found"), { statusCode: 404 }),
    );

    render(<JoinCard token={TOKEN} />);
    fireEvent.click(screen.getByRole("button", { name: "Tham gia" }));

    await waitFor(() =>
      expect(screen.getAllByText("Không vào được nhóm").length).toBeGreaterThan(
        0,
      ),
    );
    expect(push).not.toHaveBeenCalled();
  });
});

