import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import familyReducer from "@/store/family/familySlice";
import TreeProvider from "./tree-provider";
import { PanelEditor } from "./menu-editor/panel-editor";
import type { ITreeData } from "@/types/tree.types";
import React from "react";

const tree = (role: "EDITOR" | "VIEWER"): ITreeData => ({
  familyId: "f1",
  groupId: "g1",
  members: [{ id: "m1", fullName: "A", gender: "MALE", status: "ACTIVE" }],
  relationships: [],
  positions: { m1: { x: 0, y: 0 } },
  generation: 1,
  role,
  groupName: "G",
});

describe("tree affordance", () => {
  it("TreeProvider shows hidden toggle and no save/sort buttons", () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    render(
      <Provider store={store}>
        <TreeProvider tree={tree("VIEWER")} />
      </Provider>,
    );
    expect(screen.getByText("Hiện lớp ẩn")).toBeInTheDocument();
    expect(screen.queryByText("Lưu")).toBeNull();
    expect(screen.queryByText("Sắp xếp")).toBeNull();
  });

  it("PanelEditor has save and sort", async () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const r = { current: container } as React.RefObject<HTMLDivElement | null>;
    render(
      <Provider store={store}>
        <PanelEditor
          constraintsRef={r}
          setOpenFamilyForm={() => {}}
          setOpenRelationshipForm={() => {}}
          showGrid={true}
          setShowGrid={() => {}}
          onLayout={() => {}}
          nodesDraggable={true}
          setNodesDraggable={() => {}}
          groupId={"g1"}
        />
      </Provider>,
    );
    const trigger = screen.getAllByRole("button")[0];
    fireEvent.pointerDown(trigger);
    fireEvent.click(trigger);
    expect(await screen.findByText("Lưu")).toBeInTheDocument();
    expect(screen.getByText("Sắp xếp sơ đồ")).toBeInTheDocument();
  });
});
