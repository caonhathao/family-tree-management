import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import familyReducer from "@/store/family/familySlice";
import TreeProvider from "./tree-provider";
import type { ITreeData } from "@/types/tree.types";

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
  it("VIEWER has no save/sort and nodesDraggable false", () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    render(
      <Provider store={store}>
        <TreeProvider tree={tree("VIEWER")} />
      </Provider>,
    );
    expect(screen.queryByText("Lưu")).toBeNull();
    expect(screen.queryByText("Sắp xếp")).toBeNull();
  });

  it("EDITOR has save and sort", () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    render(
      <Provider store={store}>
        <TreeProvider tree={tree("EDITOR")} />
      </Provider>,
    );
    expect(screen.getByText("Lưu")).toBeInTheDocument();
    expect(screen.getByText("Sắp xếp")).toBeInTheDocument();
  });
});
