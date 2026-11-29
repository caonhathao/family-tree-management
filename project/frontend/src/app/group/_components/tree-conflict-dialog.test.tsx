import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import familyReducer, {
  treeLoaded,
  saveConflict,
  memberUpserted,
} from "@/store/family/familySlice";
import { TreeConflictDialog } from "./tree-conflict-dialog";
import type { ITreeData } from "@/types/tree.types";

vi.mock("@/modules/family/tree.actions", () => ({
  getFamilyTreeAction: vi.fn(),
}));

import { getFamilyTreeAction } from "@/modules/family/tree.actions";

const originTree = (generation = 12): ITreeData => ({
  familyId: "f1",
  groupId: "g1",
  members: [{ id: "m1", fullName: "Y", gender: "MALE", status: "ACTIVE" }],
  relationships: [],
  positions: { m1: { x: 0, y: 0 } },
  generation,
  role: "EDITOR",
  groupName: "G",
});

const reloadedTree = (generation = 14): ITreeData => ({
  familyId: "f1",
  groupId: "g1",
  members: [{ id: "m1", fullName: "Y", gender: "MALE", status: "ACTIVE" }],
  relationships: [],
  positions: { m1: { x: 0, y: 0 } },
  generation,
  role: "EDITOR",
  groupName: "G",
});

describe("tree conflict dialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders conflict generations verbatim", () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    store.dispatch(treeLoaded(originTree(12)));
    store.dispatch(saveConflict(14));
    render(
      <Provider store={store}>
        <TreeConflictDialog />
      </Provider>,
    );
    expect(screen.getByText("Dữ liệu đã thay đổi")).toBeInTheDocument();
    expect(
      screen.getByText(/Ai đó vừa lưu \(thế hệ 12 → 14\)/),
    ).toBeInTheDocument();
  });

  it("reloads tree on Tải lại cây", async () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    store.dispatch(treeLoaded(originTree(12)));
    store.dispatch(
      memberUpserted({
        id: "tmp-1",
        fullName: "X",
        gender: "FEMALE",
        status: "ACTIVE",
      }),
    );
    store.dispatch(saveConflict(14));
    vi.mocked(getFamilyTreeAction).mockResolvedValue(reloadedTree(14));

    render(
      <Provider store={store}>
        <TreeConflictDialog groupId={"g1"} />
      </Provider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Tải lại cây" }));

    await waitFor(() => expect(getFamilyTreeAction).toHaveBeenCalledWith("g1"));
    await waitFor(() => expect(store.getState().family.status).toBe("clean"));
    const created = store.getState().family.dirty.created as Map<
      string,
      unknown
    >;
    expect(created.size).toBe(0);
    expect(store.getState().family.conflict).toBeNull();
  });

  it("discloses pending changes with Vietnamese labels", () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    store.dispatch(treeLoaded(originTree(12)));
    store.dispatch(
      memberUpserted({
        id: "tmp-1",
        fullName: "X",
        gender: "FEMALE",
        status: "ACTIVE",
      }),
    );
    store.dispatch(
      memberUpserted({
        id: "m1",
        fullName: "Y",
        gender: "MALE",
        status: "ACTIVE",
      }),
    );
    store.dispatch(saveConflict(14));

    render(
      <Provider store={store}>
        <TreeConflictDialog />
      </Provider>,
    );

    expect(screen.getByText("Thêm người: X")).toBeInTheDocument();
    expect(screen.getByText("Cập nhật: Y")).toBeInTheDocument();
  });

  it("has no link to /group/activity", () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    store.dispatch(treeLoaded(originTree(12)));
    store.dispatch(saveConflict(14));
    render(
      <Provider store={store}>
        <TreeConflictDialog />
      </Provider>,
    );
    const links = screen.queryAllByRole("link");
    for (const link of links) {
      expect(link.getAttribute("href") || "").not.toContain("/group/activity");
    }
    expect(screen.queryByRole("link", { name: /xem lịch sử/i })).toBeNull();
  });
});

