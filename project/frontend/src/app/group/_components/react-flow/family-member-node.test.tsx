import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import { FamilyMemberNode } from "./family-member-node";

describe("FamilyMemberNode", () => {
  it("renders img when mediaId present", () => {
    render(
      <FamilyMemberNode
        id={"m1"}
        data={{
          id: "m1",
          fullName: "Nguyen Van A",
          gender: "MALE",
          status: "ACTIVE",
          mediaId: "ph_1",
        }}
      />,
    );
    expect(screen.getByRole("img")).toBeInTheDocument();
  });

  it("renders initials fallback when no mediaId", () => {
    render(
      <FamilyMemberNode
        id={"m2"}
        data={{
          id: "m2",
          fullName: "Tran Thi B",
          gender: "FEMALE",
          status: "ACTIVE",
        }}
      />,
    );
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("B")).toBeInTheDocument();
  });
});

