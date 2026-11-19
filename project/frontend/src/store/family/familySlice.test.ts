import { describe, expect, it } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import familyReducer, {
  treeLoaded,
  memberUpserted,
  saveCompleted,
} from "./familySlice";
import type { ITreeData } from "@/types/tree.types";

const tree: ITreeData = {
  familyId: "f1",
  groupId: "g1",
  members: [{ id: "m1", fullName: "A", gender: "MALE", status: "ACTIVE" }],
  relationships: [],
  positions: { m1: { x: 1, y: 2 } },
  generation: 1,
  role: "EDITOR",
  groupName: "G",
};

describe("familySlice", () => {
  it("treeLoaded sets clean", () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    store.dispatch(treeLoaded(tree));
    expect(store.getState().family.status).toBe("clean");
    expect(store.getState().family.origin).toEqual(tree);
  });

  it("memberUpserted new sets dirty.created", () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    store.dispatch(treeLoaded(tree));
    store.dispatch(
      memberUpserted({
        id: "tmp-1",
        fullName: "B",
        gender: "FEMALE",
        status: "ACTIVE",
      }),
    );
    expect(store.getState().family.status).toBe("dirty");
    const created = store.getState().family.dirty.created as Map<
      string,
      unknown
    >;
    expect(created.size).toBe(1);
  });

  it("saveCompleted resets", () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    store.dispatch(treeLoaded(tree));
    store.dispatch(
      memberUpserted({
        id: "tmp-1",
        fullName: "B",
        gender: "FEMALE",
        status: "ACTIVE",
      }),
    );
    store.dispatch(saveCompleted(tree));
    expect(store.getState().family.status).toBe("clean");
    const created = store.getState().family.dirty.created as Map<
      string,
      unknown
    >;
    expect(created.size).toBe(0);
  });
});

