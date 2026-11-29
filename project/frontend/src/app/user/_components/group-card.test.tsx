import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GroupCard } from "./group-card";

describe("GroupCard", () => {
  it("renders tree name", () => {
    render(
      <GroupCard
        data={{ name: "Gia đình Nguyễn", groupMembers: [], memberCount: 0 }}
      />,
    );
    expect(screen.getByText("Gia đình Nguyễn")).toBeInTheDocument();
  });

  it("renders role badge", () => {
    render(
      <GroupCard
        data={{ name: "Gia đình Nguyễn", groupMembers: [] }}
        role={"OWNER"}
        memberCount={3}
      />,
    );
    expect(screen.getByTestId("group-role")).toHaveTextContent(/OWNER/i);
  });

  it("renders member count", () => {
    render(
      <GroupCard data={{ name: "Gia đình Nguyễn", groupMembers: [1, 2, 3] }} />,
    );
    expect(screen.getByTestId("group-member-count")).toHaveTextContent("3");
  });
});

