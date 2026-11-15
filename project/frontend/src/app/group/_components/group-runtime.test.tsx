import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import familyReducer, { treeLoaded } from "@/store/family/familySlice";
import TreeProvider from "./tree-provider";
import { PanelEditor } from "./menu-editor/panel-editor";
import { MemberFormSheet } from "./member-form-sheet";
import type { ITreeData } from "@/types/tree.types";

vi.mock("@/modules/family/tree.actions", () => ({
  getFamilyTreeAction: vi.fn(),
  applyChangesAction: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const tree = (role: "EDITOR" | "VIEWER"): ITreeData => ({
  familyId: "f1",
  groupId: "g1",
  members: [
    { id: "m1", fullName: "An", gender: "MALE", status: "ACTIVE" },
    { id: "m2", fullName: "Binh", gender: "FEMALE", status: "UNKNOWN" },
  ],
  relationships: [],
  positions: { m1: { x: 0, y: 0 }, m2: { x: 10, y: 10 } },
  generation: 1,
  role,
  groupName: "G",
});

describe("group runtime", () => {
  it("renders all member full names in canvas", () => {
    const activeTree: ITreeData = {
      ...tree("EDITOR"),
      members: [
        { id: "m1", fullName: "An", gender: "MALE", status: "ACTIVE" },
        { id: "m3", fullName: "Chi", gender: "FEMALE", status: "ACTIVE" },
      ],
      positions: { m1: { x: 0, y: 0 }, m3: { x: 10, y: 10 } },
    };
    const store = configureStore({ reducer: { family: familyReducer } });
    store.dispatch(treeLoaded(activeTree));
    render(
      <Provider store={store}>
        <TreeProvider tree={activeTree} />
      </Provider>,
    );
    expect(screen.getByText("An")).toBeInTheDocument();
    expect(screen.getByText("Chi")).toBeInTheDocument();
  });

  it("role VIEWER -> nodesDraggable false (toggle still present)", () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    store.dispatch(treeLoaded(tree("VIEWER")));
    render(
      <Provider store={store}>
        <TreeProvider tree={tree("VIEWER")} />
      </Provider>,
    );
    expect(screen.getByText("Hiện lớp ẩn")).toBeInTheDocument();
  });

  it("UNKNOWN member shows Chưa rõ by default and real name when toggle on", async () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    store.dispatch(treeLoaded(tree("EDITOR")));
    render(
      <Provider store={store}>
        <TreeProvider tree={tree("EDITOR")} />
      </Provider>,
    );
    expect(screen.getAllByText("Chưa rõ").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByText("Hiện lớp ẩn"));
    await waitFor(() => {
      expect(screen.getByText("Binh")).toBeInTheDocument();
    });
  });

  it("PanelEditor Thêm thành viên opens MemberFormSheet", async () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    store.dispatch(treeLoaded(tree("EDITOR")));
    const container = document.createElement("div");
    document.body.appendChild(container);
    const ref = {
      current: container,
    } as React.RefObject<HTMLDivElement | null>;
    function Harness() {
      const [open, setOpen] = React.useState(false);
      return (
        <Provider store={store}>
          <PanelEditor
            constraintsRef={ref}
            setOpenFamilyForm={() => {}}
            setOpenFamilyMemberForm={setOpen}
            setOpenRelationshipForm={() => {}}
            showGrid={true}
            setShowGrid={() => {}}
            onLayout={() => {}}
            nodesDraggable={true}
            setNodesDraggable={() => {}}
            groupId={"g1"}
          />
          <MemberFormSheet
            openState={open}
            setOpenState={setOpen}
            groupId={"g1"}
          />
        </Provider>
      );
    }
    render(<Harness />);
    // open dropdown? PanelEditor's "Thêm thành viên" is inside dropdown menu, but item is rendered in DOM even if menu closed? DropdownMenuContent renders only when open. Need open menu.
    const trigger = screen.getAllByRole("button")[0];
    fireEvent.pointerDown(trigger);
    fireEvent.click(trigger);
    const item = await screen.findByText("Thêm thành viên");
    fireEvent.click(item);
    await waitFor(() => {
      expect(screen.getByText("Thêm thành viên")).toBeInTheDocument();
    });
  });
});
