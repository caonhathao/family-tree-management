/* eslint-disable @typescript-eslint/no-explicit-any */
import { enableMapSet } from "immer";
enableMapSet();
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { ITreeData, ITreeMember, DirtySet } from "@/types/tree.types";
import { TreeMemberStatus } from "@/types/tree.types";

type FamilyStatus = "loading" | "clean" | "dirty" | "saving" | "conflict";

interface FamilyState {
  status: FamilyStatus;
  origin: ITreeData | null;
  dirty: DirtySet;
  conflict: { currentGeneration: number } | null;
  // legacy compat fields (kept for gradual migration of old forms)
  draft?: unknown;
}

function emptyDirty(): DirtySet {
  return {
    created: new Map(),
    updated: new Map(),
    deletedRelations: new Set(),
    createdRelations: new Map(),
    layout: null,
  };
}

function cloneEmptyDirty(): DirtySet {
  return {
    created: new Map(),
    updated: new Map(),
    deletedRelations: new Set(),
    createdRelations: new Map(),
    layout: null,
  };
}

function normalizeDirty(dirty: DirtySet | undefined): DirtySet {
  if (!dirty) return cloneEmptyDirty();
  const created: any =
    dirty.created instanceof Map
      ? dirty.created
      : new Map(
          Array.isArray(dirty.created)
            ? (dirty.created as unknown[]).map((v, i) => [String(i), v])
            : Object.entries(
                (dirty.created as unknown as Record<string, unknown>) ?? {},
              ),
        );
  const updated: any =
    dirty.updated instanceof Map
      ? dirty.updated
      : new Map(
          Array.isArray(dirty.updated)
            ? (dirty.updated as unknown[]).map((v, i) => [String(i), v])
            : Object.entries(
                (dirty.updated as unknown as Record<string, unknown>) ?? {},
              ),
        );
  const deletedRelations: any =
    dirty.deletedRelations instanceof Set
      ? dirty.deletedRelations
      : new Set(
          Array.isArray(dirty.deletedRelations)
            ? dirty.deletedRelations
            : Object.values(
                (dirty.deletedRelations as unknown as Record<
                  string,
                  unknown
                >) ?? {},
              ),
        );
  const createdRelations: any =
    dirty.createdRelations instanceof Map
      ? dirty.createdRelations
      : Array.isArray(dirty.createdRelations)
        ? new Map(
            (dirty.createdRelations as unknown[]).map((v, i) => [String(i), v]),
          )
        : new Map(
            Object.entries(
              (dirty.createdRelations as unknown as Record<string, unknown>) ??
                {},
            ),
          );
  return {
    created: created as DirtySet["created"],
    updated: updated as DirtySet["updated"],
    deletedRelations: deletedRelations as DirtySet["deletedRelations"],
    createdRelations: createdRelations as DirtySet["createdRelations"],
    layout: dirty.layout ?? null,
  } as DirtySet;
}

function extractTree(payload: unknown): ITreeData | null {
  if (
    payload &&
    typeof payload === "object" &&
    "tree" in (payload as Record<string, unknown>)
  ) {
    const t = (payload as Record<string, unknown>).tree;
    if (t && typeof t === "object") return t as ITreeData;
  }
  if (
    payload &&
    typeof payload === "object" &&
    "members" in (payload as Record<string, unknown>)
  ) {
    return payload as ITreeData;
  }
  return payload as ITreeData | null;
}

function extractMember(payload: unknown): ITreeMember {
  if (
    payload &&
    typeof payload === "object" &&
    "member" in (payload as Record<string, unknown>)
  ) {
    const m = (payload as Record<string, unknown>).member;
    if (m && typeof m === "object") return m as ITreeMember;
  }
  return payload as ITreeMember;
}

function extractRelation(payload: unknown): Record<string, unknown> {
  if (payload && typeof payload === "object") {
    const p = payload as Record<string, unknown>;
    if (p.relation && typeof p.relation === "object")
      return p.relation as Record<string, unknown>;
    if (p.rel && typeof p.rel === "object")
      return p.rel as Record<string, unknown>;
  }
  return (payload ?? {}) as Record<string, unknown>;
}

const initialState: FamilyState = {
  status: "loading",
  origin: null,
  dirty: emptyDirty(),
  conflict: null,
};

const familySlice = createSlice({
  name: "family",
  initialState,
  reducers: {
    treeLoading: (state) => {
      state.status = "loading";
    },
    treeLoaded: (
      state,
      action: PayloadAction<ITreeData | { tree: ITreeData }>,
    ) => {
      const tree = extractTree(action.payload);
      state.origin = tree
        ? (JSON.parse(JSON.stringify(tree)) as ITreeData)
        : null;
      state.dirty = cloneEmptyDirty();
      state.status = "clean";
      state.conflict = null;
    },
    memberUpserted: (
      state,
      action: PayloadAction<ITreeMember | { member: ITreeMember }>,
    ) => {
      const dirty = normalizeDirty(state.dirty);
      const member = extractMember(action.payload);
      const origin = state.origin;
      const existsInOrigin =
        !!origin &&
        Array.isArray(origin.members) &&
        origin.members.some((m) => m.id === member.id);

      const created = new Map(dirty.created) as any;
      const updated = new Map(dirty.updated) as any;

      // already in created set (by id or clientRef)
      const memberAny = member as any;
      const clientRef =
        (typeof memberAny.clientRef === "string" && memberAny.clientRef) ||
        (typeof member.id === "string" && member.id.startsWith("tmp")
          ? member.id
          : "") ||
        "";

      if (clientRef && created.has(clientRef)) {
        const prev = created.get(clientRef) as ITreeMember & {
          clientRef: string;
        };
        created.set(clientRef, { ...prev, ...member, clientRef });
      } else if (
        !existsInOrigin &&
        (clientRef || !origin?.members?.some((m) => m.id === member.id))
      ) {
        const ref = clientRef || member.id || `tmp_${created.size + 1}`;
        created.set(ref, { ...member, id: member.id || ref, clientRef: ref });
      } else if (member.id) {
        const prev = updated.get(member.id) ?? {};
        updated.set(member.id, { ...prev, ...member });
      }

      state.dirty = {
        created,
        updated,
        deletedRelations: dirty.deletedRelations,
        createdRelations: dirty.createdRelations,
        layout: dirty.layout,
      };
      state.status = "dirty";
    },
    memberTagged: {
      reducer: (
        state,
        action: PayloadAction<{ id: string; status: TreeMemberStatus }>,
      ) => {
        const dirty = normalizeDirty(state.dirty);
        const { id, status } = action.payload;
        const created = new Map(dirty.created) as any;
        const updated = new Map(dirty.updated) as any;
        if (created.has(id)) {
          const prev = created.get(id) as ITreeMember & { clientRef: string };
          created.set(id, { ...prev, status });
        } else {
          const prev = updated.get(id) ?? {};
          updated.set(id, { ...prev, status });
        }
        state.dirty = {
          created,
          updated,
          deletedRelations: dirty.deletedRelations,
          createdRelations: dirty.createdRelations,
          layout: dirty.layout,
        };
        state.status = "dirty";
      },
      prepare: (idOrPayload: unknown, statusArg?: TreeMemberStatus) => {
        if (typeof idOrPayload === "string") {
          return {
            payload: { id: idOrPayload, status: statusArg ?? "UNKNOWN" },
          };
        }
        const p = (idOrPayload ?? {}) as Record<string, unknown>;
        return {
          payload: {
            id: String(p.id ?? p.memberId ?? ""),
            status: (p.status as TreeMemberStatus) ?? statusArg ?? "UNKNOWN",
          },
        };
      },
    },
    relationAdded: (state, action: PayloadAction<unknown>) => {
      const dirty = normalizeDirty(state.dirty);
      const rel = extractRelation(action.payload);
      const createdRelations = new Map(dirty.createdRelations as any) as any;
      const clientRef =
        (typeof rel.clientRef === "string" && rel.clientRef) ||
        (typeof rel.id === "string" && rel.id) ||
        `rel_${createdRelations.size + 1}`;
      createdRelations.set(clientRef, {
        ...rel,
        clientRef,
        fromId: String(rel.fromId ?? rel.fromMemberId ?? ""),
        toId: String(rel.toId ?? rel.toMemberId ?? ""),
        kind: (rel.kind ?? rel.type) as "PARENT" | "SPOUSE",
      } as never);
      state.dirty = {
        created: dirty.created,
        updated: dirty.updated,
        deletedRelations: dirty.deletedRelations,
        createdRelations,
        layout: dirty.layout,
      };
      state.status = "dirty";
    },
    relationDeleted: (
      state,
      action: PayloadAction<string | { id?: string; relationId?: string }>,
    ) => {
      const dirty = normalizeDirty(state.dirty);
      const id =
        typeof action.payload === "string"
          ? action.payload
          : String(
              (action.payload as Record<string, unknown>)?.id ??
                (action.payload as Record<string, unknown>)?.relationId ??
                "",
            );
      const deleted = new Set(dirty.deletedRelations) as any;
      deleted.add(id);
      state.dirty = {
        created: dirty.created,
        updated: dirty.updated,
        deletedRelations: deleted,
        createdRelations: dirty.createdRelations,
        layout: dirty.layout,
      };
      state.status = "dirty";
    },
    layoutMoved: {
      reducer: (
        state,
        action: PayloadAction<{ memberId: string; x: number; y: number }>,
      ) => {
        const dirty = normalizeDirty(state.dirty);
        const { memberId, x, y } = action.payload;
        const layout = { ...(dirty.layout ?? {}) } as Record<
          string,
          { x: number; y: number }
        >;
        layout[memberId] = { x, y };
        state.dirty = {
          created: dirty.created,
          updated: dirty.updated,
          deletedRelations: dirty.deletedRelations,
          createdRelations: dirty.createdRelations,
          layout,
        };
        state.status = "dirty";
      },
      prepare: (memberIdOrPayload: unknown, xArg?: number, yArg?: number) => {
        if (typeof memberIdOrPayload === "string") {
          return {
            payload: {
              memberId: memberIdOrPayload,
              x: xArg ?? 0,
              y: yArg ?? 0,
            },
          };
        }
        const p = (memberIdOrPayload ?? {}) as Record<string, unknown>;
        return {
          payload: {
            memberId: String(p.memberId ?? p.id ?? p.member ?? ""),
            x: Number(p.x ?? xArg ?? 0),
            y: Number(p.y ?? yArg ?? 0),
          },
        };
      },
    },
    saveStarted: (state) => {
      state.status = "saving";
    },
    saveCompleted: (
      state,
      action: PayloadAction<ITreeData | { tree: ITreeData }>,
    ) => {
      const tree = extractTree(action.payload);
      state.origin = tree
        ? (JSON.parse(JSON.stringify(tree)) as ITreeData)
        : state.origin;
      state.dirty = cloneEmptyDirty();
      state.status = "clean";
      state.conflict = null;
    },
    saveConflict: {
      reducer: (
        state,
        action: PayloadAction<{ currentGeneration: number } | number>,
      ) => {
        const cg =
          typeof action.payload === "number"
            ? action.payload
            : Number(
                (action.payload as Record<string, unknown>)
                  ?.currentGeneration ??
                  (action.payload as Record<string, unknown>)?.generation ??
                  0,
              );
        state.status = "conflict";
        state.conflict = { currentGeneration: cg };
      },
      prepare: (currentGenerationOrPayload: unknown) => {
        if (typeof currentGenerationOrPayload === "number") {
          return { payload: { currentGeneration: currentGenerationOrPayload } };
        }
        const p = (currentGenerationOrPayload ?? {}) as Record<string, unknown>;
        const cg = p.currentGeneration ?? p.generation ?? p;
        return { payload: { currentGeneration: Number(cg) } };
      },
    },
    saveFailed: (state, _action: PayloadAction<unknown>) => {
      state.status = "dirty";
    },
    conflictReloaded: (
      state,
      action: PayloadAction<ITreeData | { tree: ITreeData }>,
    ) => {
      const tree = extractTree(action.payload);
      state.origin = tree
        ? (JSON.parse(JSON.stringify(tree)) as ITreeData)
        : state.origin;
      state.dirty = cloneEmptyDirty();
      state.status = "clean";
      state.conflict = null;
    },
    dirtyDiscarded: (state) => {
      state.dirty = cloneEmptyDirty();
      state.status = "clean";
      state.conflict = null;
    },

    // legacy compat reducers (no-op-ish) for gradual migration
    setDraft: (_state, _action: PayloadAction<unknown>) => {
      // keep as no-op to avoid breaking old forms during migration
    },
    setOrigin: (state, action: PayloadAction<unknown>) => {
      const tree = extractTree(action.payload);
      if (tree) {
        state.origin = JSON.parse(JSON.stringify(tree)) as ITreeData;
        state.dirty = cloneEmptyDirty();
        state.status = "clean";
        state.conflict = null;
      }
    },
    updateMemberInDraft: (_state, _action: PayloadAction<unknown>) => {},
    deleteAll: (state) => {
      state.origin = null;
      state.dirty = cloneEmptyDirty();
      state.status = "clean";
      state.conflict = null;
    },
    syncSuccess: (state) => {
      state.status = "clean";
      if (state.origin) {
        state.dirty = cloneEmptyDirty();
      }
    },
  },
});

export const {
  treeLoading,
  treeLoaded,
  memberUpserted,
  memberTagged,
  relationAdded,
  relationDeleted,
  layoutMoved,
  saveStarted,
  saveCompleted,
  saveConflict,
  saveFailed,
  conflictReloaded,
  dirtyDiscarded,
  setDraft,
  setOrigin,
  updateMemberInDraft,
  deleteAll,
  syncSuccess,
} = familySlice.actions;

export default familySlice.reducer;
