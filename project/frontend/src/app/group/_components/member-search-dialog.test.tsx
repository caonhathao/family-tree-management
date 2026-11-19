import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen, act } from "@testing-library/react";
import React from "react";

vi.mock("@/modules/family/tree.actions", () => ({
  searchMembersAction: vi.fn(),
}));

import { searchMembersAction } from "@/modules/family/tree.actions";
import { MemberSearchDialog } from "./member-search-dialog";

const makeMember = (
  id: string,
  fullName: string,
  status: "ACTIVE" | "UNKNOWN" = "ACTIVE",
) => ({
  id,
  fullName,
  gender: "MALE",
  status,
});

describe("member search dialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("debounces 250ms before requesting", async () => {
    vi.mocked(searchMembersAction).mockResolvedValue([
      makeMember("m1", "Nguyen An"),
    ]);
    const onSelect = vi.fn();
    render(
      <MemberSearchDialog
        groupId={"g1"}
        showHidden={false}
        onSelect={onSelect}
        open
      />,
    );
    const input = screen.getByRole("textbox", { name: /Tìm người trên cây/i });
    fireEvent.change(input, { target: { value: "Nguy" } });
    // before 250ms no request
    vi.advanceTimersByTime(100);
    expect(searchMembersAction).not.toHaveBeenCalled();
    // after 250ms request fires
    await act(async () => {
      await vi.runAllTimersAsync();
    });
    expect(searchMembersAction).toHaveBeenCalledWith("g1", "Nguy");
    expect(screen.getByText("Nguyen An")).toBeInTheDocument();
  });

  it("clicking result calls onSelect with memberId and closes", async () => {
    vi.mocked(searchMembersAction).mockResolvedValue([
      makeMember("m1", "Nguyen An"),
    ]);
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <MemberSearchDialog
        groupId={"g1"}
        showHidden={false}
        onSelect={onSelect}
        open
        onOpenChange={onOpenChange}
      />,
    );
    const input = screen.getByRole("textbox", { name: /Tìm người trên cây/i });
    fireEvent.change(input, { target: { value: "Nguy" } });
    await act(async () => {
      await vi.runAllTimersAsync();
    });
    expect(screen.getByText("Nguyen An")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Nguyen An"));
    expect(onSelect).toHaveBeenCalledWith("m1");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("excludes UNKNOWN when showHidden false, includes when true", async () => {
    vi.mocked(searchMembersAction).mockResolvedValue([
      makeMember("m1", "An", "ACTIVE"),
      makeMember("m2", "Binh", "UNKNOWN"),
    ]);
    const onSelect = vi.fn();
    const { rerender } = render(
      <MemberSearchDialog
        groupId={"g1"}
        showHidden={false}
        onSelect={onSelect}
        open
      />,
    );
    const input = screen.getByRole("textbox", { name: /Tìm người trên cây/i });
    fireEvent.change(input, { target: { value: "x" } });
    await act(async () => {
      await vi.runAllTimersAsync();
    });
    expect(screen.getByText("An")).toBeInTheDocument();
    expect(screen.queryByText("Binh")).not.toBeInTheDocument();

    rerender(
      <MemberSearchDialog
        groupId={"g1"}
        showHidden={true}
        onSelect={onSelect}
        open
      />,
    );
    const input2 = screen.getByRole("textbox", { name: /Tìm người trên cây/i });
    fireEvent.change(input2, { target: { value: "x" } });
    await act(async () => {
      await vi.runAllTimersAsync();
    });
    expect(screen.getByText("Binh")).toBeInTheDocument();
  });
});

