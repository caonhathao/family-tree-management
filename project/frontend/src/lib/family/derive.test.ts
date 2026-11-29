import { describe, expect, it } from "vitest";

import {
  computeGenerations,
  materializeRelationships,
  layoutTree,
  buildOperations,
  applyIdMap,
} from "./derive";
import type {
  ITreeMember,
  ITreeRelationship,
  ITreeData,
  DirtySet,
} from "@/types/tree.types";

describe("computeGenerations", () => {
  it("assigns generations for a 2-generation tree", () => {
    const members: ITreeMember[] = [
      { id: "cha", fullName: "Cha", gender: "MALE", status: "ACTIVE" },
      { id: "me", fullName: "Me", gender: "FEMALE", status: "ACTIVE" },
      { id: "con", fullName: "Con", gender: "MALE", status: "ACTIVE" },
    ];
    const rels: ITreeRelationship[] = [
      { id: "r1", fromId: "cha", toId: "con", kind: "PARENT" },
    ];
    const gen = computeGenerations(members, rels);
    expect(gen.cha).toBe(0);
    expect(gen.con).toBe(1);
  });

  it("returns 0 for nodes in a cycle without throwing", () => {
    const members: ITreeMember[] = [
      { id: "A", fullName: "A", gender: "MALE", status: "ACTIVE" },
      { id: "B", fullName: "B", gender: "MALE", status: "ACTIVE" },
    ];
    const rels: ITreeRelationship[] = [
      { id: "r1", fromId: "A", toId: "B", kind: "PARENT" },
      { id: "r2", fromId: "B", toId: "A", kind: "PARENT" },
    ];
    const gen = computeGenerations(members, rels);
    expect(gen.A).toBe(0);
    expect(gen.B).toBe(0);
  });
});

describe("materializeRelationships", () => {
  it("adds reverse edges", () => {
    const rels: ITreeRelationship[] = [
      { id: "r1", fromId: "a", toId: "b", kind: "PARENT" },
    ];
    const out = materializeRelationships(rels);
    expect(out).toHaveLength(2);
    expect(out[1]).toMatchObject({ fromId: "b", toId: "a", kind: "PARENT" });
  });
});

describe("layoutTree", () => {
  it("lays out spouse pair with width NODE_WIDTH*2+SPOUSE_GAP", () => {
    const members: ITreeMember[] = [
      { id: "a", fullName: "A", gender: "MALE", status: "ACTIVE" },
      { id: "b", fullName: "B", gender: "FEMALE", status: "ACTIVE" },
    ];
    const rels: ITreeRelationship[] = [
      { id: "s", fromId: "a", toId: "b", kind: "SPOUSE" },
    ];
    const pos = layoutTree(members, rels);
    const dx = Math.abs(pos.a.x - pos.b.x);
    // center distance spouse pair = NODE_WIDTH + SPOUSE_GAP = 174; top-left same diff
    expect(dx).toBe(150 + 24);
  });

  it("lays out two children with sibling gap", () => {
    const members: ITreeMember[] = [
      { id: "p", fullName: "P", gender: "MALE", status: "ACTIVE" },
      { id: "c1", fullName: "C1", gender: "MALE", status: "ACTIVE" },
      { id: "c2", fullName: "C2", gender: "FEMALE", status: "ACTIVE" },
    ];
    const rels: ITreeRelationship[] = [
      { id: "r1", fromId: "p", toId: "c1", kind: "PARENT" },
      { id: "r2", fromId: "p", toId: "c2", kind: "PARENT" },
    ];
    const pos = layoutTree(members, rels);
    expect(Math.abs(pos.c1.y - pos.p.y)).toBe(160);
    // top-left distance between children
    const dx = Math.abs(pos.c1.x - pos.c2.x);
    expect(dx).toBe(150 + 40);
  });
});

describe("buildOperations", () => {
  it("creates MEMBER_CREATE with clientRef and no id", () => {
    const origin: ITreeData = {
      familyId: "f",
      groupId: "g",
      members: [],
      relationships: [],
      positions: {},
      generation: 1,
      role: "EDITOR",
      groupName: "G",
    };
    const dirty: DirtySet = {
      created: new Map([
        [
          "tmp-1",
          {
            id: "tmp-1",
            fullName: "New",
            gender: "MALE",
            status: "ACTIVE",
            clientRef: "tmp-1",
          },
        ],
      ]),
      updated: new Map(),
      deletedRelations: new Set(),
      createdRelations: new Map(),
      layout: null,
    };
    const ops = buildOperations(origin, dirty);
    expect(ops).toHaveLength(1);
    expect(ops[0]).toMatchObject({ type: "MEMBER_CREATE", clientRef: "tmp-1" });
    expect(JSON.stringify(ops[0])).not.toMatch(/"id"/);
  });

  it("sends only diff for updates", () => {
    const origin: ITreeData = {
      familyId: "f",
      groupId: "g",
      members: [
        { id: "m1", fullName: "Old", gender: "MALE", status: "ACTIVE" },
      ],
      relationships: [],
      positions: {},
      generation: 1,
      role: "EDITOR",
      groupName: "G",
    };
    const dirty: DirtySet = {
      created: new Map(),
      updated: new Map([["m1", { fullName: "New" }]]),
      deletedRelations: new Set(),
      createdRelations: new Map(),
      layout: null,
    };
    const ops = buildOperations(origin, dirty);
    expect(ops[0]).toMatchObject({
      type: "MEMBER_UPDATE",
      id: "m1",
      data: { fullName: "New" },
    });
  });

  it("allows relation fromId clientRef tmp-1", () => {
    const origin: ITreeData = {
      familyId: "f",
      groupId: "g",
      members: [],
      relationships: [],
      positions: {},
      generation: 1,
      role: "EDITOR",
      groupName: "G",
    };
    const dirty: DirtySet = {
      created: new Map(),
      updated: new Map(),
      deletedRelations: new Set(),
      createdRelations: new Map([
        [
          "tmp-r",
          { clientRef: "tmp-r", fromId: "tmp-1", toId: "m2", kind: "PARENT" },
        ],
      ]),
      layout: null,
    };
    const ops = buildOperations(origin, dirty);
    const rel = ops.find((o) => o.type === "RELATION_CREATE") as {
      fromId: string;
    };
    expect(rel.fromId).toBe("tmp-1");
  });

  it("emits LAYOUT_SAVE when layout present", () => {
    const origin: ITreeData = {
      familyId: "f",
      groupId: "g",
      members: [],
      relationships: [],
      positions: {},
      generation: 1,
      role: "EDITOR",
      groupName: "G",
    };
    const dirty: DirtySet = {
      created: new Map(),
      updated: new Map(),
      deletedRelations: new Set(),
      createdRelations: new Map(),
      layout: { m1: { x: 10, y: 20 } },
    };
    const ops = buildOperations(origin, dirty);
    expect(ops.find((o) => o.type === "LAYOUT_SAVE")).toBeTruthy();
  });

  it("output contains no localId or generation", () => {
    const origin: ITreeData = {
      familyId: "f",
      groupId: "g",
      members: [
        {
          id: "m1",
          fullName: "Old",
          gender: "MALE",
          status: "ACTIVE",
          generation: 0,
        } as unknown as ITreeMember,
      ],
      relationships: [],
      positions: {},
      generation: 1,
      role: "EDITOR",
      groupName: "G",
    };
    const dirty: DirtySet = {
      created: new Map([
        [
          "tmp-1",
          {
            id: "tmp-1",
            fullName: "New",
            gender: "MALE",
            status: "ACTIVE",
            clientRef: "tmp-1",
            generation: 2,
          } as unknown as ITreeMember & { clientRef: string },
        ],
      ]),
      updated: new Map([
        ["m1", { fullName: "New", generation: 3 } as Partial<ITreeMember>],
      ]),
      deletedRelations: new Set(),
      createdRelations: new Map(),
      layout: null,
    };
    const ops = buildOperations(origin, dirty);
    expect(JSON.stringify(ops)).not.toMatch(/localId|"generation"/);
  });
});

describe("applyIdMap", () => {
  it("replaces tmp ids in member id and relation endpoints", () => {
    const tree: ITreeData = {
      familyId: "f",
      groupId: "g",
      members: [
        { id: "tmp-1", fullName: "New", gender: "MALE", status: "ACTIVE" },
      ],
      relationships: [
        { id: "r1", fromId: "tmp-1", toId: "m2", kind: "PARENT" },
      ],
      positions: {},
      generation: 1,
      role: "EDITOR",
      groupName: "G",
    };
    const out = applyIdMap(tree, { "tmp-1": "m_42" });
    expect(out.members[0].id).toBe("m_42");
    expect(out.relationships[0].fromId).toBe("m_42");
  });
});

