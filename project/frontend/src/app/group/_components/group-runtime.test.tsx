import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import familyReducer, { treeLoaded } from "@/store/family/familySlice";
import userReducer from "@/store/user/userSlice";
import eventsReducer from "@/store/events/eventsSlice";
import { GroupContentPage } from "./group-content";
import { PanelEditor } from "./menu-editor/panel-editor";
import { MemberFormSheet } from "./member-form-sheet";
import type { ITreeData } from "@/types/tree.types";
import type { IResponseGroupFamilyDetailDto } from "@/modules/group-family/group-family.dto";
import type { IDraftFamilyData } from "@/types/draft.types";

vi.mock("@/modules/family/tree.actions", () => ({
  getFamilyTreeAction: vi.fn(),
  applyChangesAction: vi.fn(),
  searchMembersAction: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const tree = (role: "OWNER" | "EDITOR" | "VIEWER"): ITreeData => ({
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

const group: IResponseGroupFamilyDetailDto = {
  id: "g1",
  name: "G",
  description: "",
  createdAt: "",
  updatedAt: "",
  groupMembers: [],
};

const familyDraft = {
  members: [],
  relationships: [],
  family: { id: "f1", groupId: "g1" },
} as unknown as IDraftFamilyData;

describe("group runtime", () => {
  it("renders all member full names in canvas", async () => {
    const { getFamilyTreeAction } =
      await import("@/modules/family/tree.actions");
    const activeTree: ITreeData = {
      ...tree("EDITOR"),
      members: [
        { id: "m1", fullName: "An", gender: "MALE", status: "ACTIVE" },
        { id: "m3", fullName: "Chi", gender: "FEMALE", status: "ACTIVE" },
      ],
      positions: { m1: { x: 0, y: 0 }, m3: { x: 10, y: 10 } },
    };
    vi.mocked(getFamilyTreeAction).mockResolvedValue(activeTree);
    const store = configureStore({
      reducer: {
        family: familyReducer,
        user: userReducer,
        events: eventsReducer,
      },
    });
    render(
      <Provider store={store}>
        <GroupContentPage group={group} family={familyDraft} />
      </Provider>,
    );
    await waitFor(() => {
      expect(screen.getByText("An")).toBeInTheDocument();
      expect(screen.getByText("Chi")).toBeInTheDocument();
    });
  });

  it("role VIEWER -> toggle present", async () => {
    const { getFamilyTreeAction } =
      await import("@/modules/family/tree.actions");
    vi.mocked(getFamilyTreeAction).mockResolvedValue(tree("VIEWER"));
    const store = configureStore({
      reducer: {
        family: familyReducer,
        user: userReducer,
        events: eventsReducer,
      },
    });
    render(
      <Provider store={store}>
        <GroupContentPage group={group} family={familyDraft} />
      </Provider>,
    );
    await waitFor(() => {
      expect(screen.getByText("Hiện lớp ẩn")).toBeInTheDocument();
    });
  });

  it("UNKNOWN member shows Chưa rõ by default and real name when toggle on", async () => {
    const { getFamilyTreeAction } =
      await import("@/modules/family/tree.actions");
    vi.mocked(getFamilyTreeAction).mockResolvedValue(tree("EDITOR"));
    const store = configureStore({
      reducer: {
        family: familyReducer,
        user: userReducer,
        events: eventsReducer,
      },
    });
    render(
      <Provider store={store}>
        <GroupContentPage group={group} family={familyDraft} />
      </Provider>,
    );
    await waitFor(() => {
      expect(screen.getAllByText("Chưa rõ").length).toBeGreaterThan(0);
    });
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
    const trigger = screen.getAllByRole("button")[0];
    fireEvent.pointerDown(trigger);
    fireEvent.click(trigger);
    const item = await screen.findByText("Thêm thành viên");
    fireEvent.click(item);
    await waitFor(() => {
      expect(screen.getByText("Thêm thành viên")).toBeInTheDocument();
    });
  });

  it("search button opens member search dialog", async () => {
    const { getFamilyTreeAction } =
      await import("@/modules/family/tree.actions");
    vi.mocked(getFamilyTreeAction).mockResolvedValue(tree("EDITOR"));
    const store = configureStore({
      reducer: {
        family: familyReducer,
        user: userReducer,
        events: eventsReducer,
      },
    });
    render(
      <Provider store={store}>
        <GroupContentPage group={group} family={familyDraft} />
      </Provider>,
    );
    await waitFor(() => {
      expect(screen.getByText("An")).toBeInTheDocument();
    });
    const btn = screen.getByRole("button", { name: "Tìm người trên cây" });
    fireEvent.click(btn);
    await waitFor(() => {
      expect(screen.getByText("Tìm người trên cây")).toBeInTheDocument();
    });
  });

  const renderPanel = (role: "OWNER" | "EDITOR" | "VIEWER") => {
    const store = configureStore({ reducer: { family: familyReducer } });
    store.dispatch(treeLoaded(tree(role)));
    const container = document.createElement("div");
    document.body.appendChild(container);
    const ref = {
      current: container,
    } as React.RefObject<HTMLDivElement | null>;
    render(
      <Provider store={store}>
        <PanelEditor
          constraintsRef={ref}
          setOpenFamilyForm={() => {}}
          setOpenFamilyMemberForm={() => {}}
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
    return { store };
  };

  it("PanelEditor hides save and arrange controls for VIEWER", async () => {
    renderPanel("VIEWER");
    const trigger = screen.getAllByRole("button")[0];
    fireEvent.pointerDown(trigger);
    fireEvent.click(trigger);
    await waitFor(() => {
      expect(screen.queryByText("Lưu")).not.toBeInTheDocument();
      expect(screen.queryByText("Sắp xếp sơ đồ")).not.toBeInTheDocument();
      expect(screen.queryByText("Hành động")).not.toBeInTheDocument();
    });
  });

  it("PanelEditor shows save and arrange controls for OWNER", async () => {
    renderPanel("OWNER");
    const trigger = screen.getAllByRole("button")[0];
    fireEvent.pointerDown(trigger);
    fireEvent.click(trigger);
    await waitFor(() => {
      expect(screen.getByText("Lưu")).toBeInTheDocument();
      expect(screen.getByText("Sắp xếp sơ đồ")).toBeInTheDocument();
      expect(screen.getByText("Hành động")).toBeInTheDocument();
    });
  });

  it("PanelEditor shows save and arrange controls for EDITOR", async () => {
    renderPanel("EDITOR");
    const trigger = screen.getAllByRole("button")[0];
    fireEvent.pointerDown(trigger);
    fireEvent.click(trigger);
    await waitFor(() => {
      expect(screen.getByText("Lưu")).toBeInTheDocument();
      expect(screen.getByText("Sắp xếp sơ đồ")).toBeInTheDocument();
    });
  });
});

