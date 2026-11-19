import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import familyReducer from "@/store/family/familySlice";
import { PanelEditor } from "./menu-editor/panel-editor";
import React from "react";

describe("tree affordance", () => {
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

