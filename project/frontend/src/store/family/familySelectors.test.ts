import { describe, expect, it } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import familyReducer, { treeLoaded } from "./familySlice";
import { selectBuildTree } from "./familySelectors";
import { layoutTree } from "@/lib/family/derive";
import type { ITreeData, ITreeMember } from "@/types/tree.types";

const members: ITreeMember[] = [
  { id: "m1", fullName: "A", gender: "MALE", status: "ACTIVE" },
  { id: "m2", fullName: "B", gender: "FEMALE", status: "UNKNOWN" },
];
const relationships = [
  { id: "r1", fromId: "m1", toId: "m2", kind: "PARENT" as const },
];

const tree: ITreeData = {
  familyId: "f1",
  groupId: "g1",
  members,
  relationships,
  positions: layoutTree(members, relationships),
  generation: 1,
  role: "EDITOR",
  groupName: "G",
};

describe("selectors", () => {
  it("build tree nodes/edges and placeholder", () => {
    const store = configureStore({ reducer: { family: familyReducer } });
    store.dispatch(treeLoaded(tree));
    const { nodes, edges } = selectBuildTree(store.getState()) as {
      nodes: { id: string; data: { placeholder?: boolean } }[];
      edges: unknown[];
    };
    expect(nodes).toHaveLength(2);
    // materialize doubles edges
    expect(edges).toHaveLength(2);
    const unknownNode = nodes.find((n) => n.id === "m2");
    expect(unknownNode?.data.placeholder).toBe(true);
  });

  it("cycle does not crash and gen 0", async () => {
    const { computeGenerations } = await import("@/lib/family/derive");
    const gens = computeGenerations(
      [
        { id: "a", fullName: "a", gender: "MALE", status: "ACTIVE" },
        { id: "b", fullName: "b", gender: "MALE", status: "ACTIVE" },
      ],
      [
        { id: "r", fromId: "a", toId: "b", kind: "PARENT" },
        { id: "r2", fromId: "b", toId: "a", kind: "PARENT" },
      ],
    );
    expect(gens.a).toBe(0);
    expect(gens.b).toBe(0);
  });
});

