/* eslint-disable @typescript-eslint/no-explicit-any */
import { materializeRelationships } from "@/lib/family/derive";
import type {
  ITreeData,
  ITreeMember,
  ITreeRelationship,
  DirtySet,
} from "@/types/tree.types";

interface FamilyLikeState {
  status?: string;
  origin?: ITreeData | null;
  dirty?: DirtySet;
  conflict?: { currentGeneration: number } | null;
}

function getFamilyState(state: unknown): FamilyLikeState {
  if (
    state &&
    typeof state === "object" &&
    "family" in (state as Record<string, unknown>)
  ) {
    return (state as Record<string, unknown>).family as FamilyLikeState;
  }
  return (state ?? {}) as FamilyLikeState;
}

function normalizeDirty(dirty: DirtySet | undefined): DirtySet {
  if (!dirty) {
    return {
      created: new Map(),
      updated: new Map(),
      deletedRelations: new Set(),
      createdRelations: new Map(),
      layout: null,
    };
  }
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

function toDirtyRelation(value: unknown, key: string) {
  if (value && typeof value === "object") {
    const v = value as Record<string, unknown>;
    const clientRef =
      (typeof v.clientRef === "string" && v.clientRef) ||
      (typeof v.id === "string" && v.id) ||
      key;
    const fromId =
      (typeof v.fromId === "string" && v.fromId) ||
      (typeof v.fromMemberId === "string" && v.fromMemberId) ||
      "";
    const toId =
      (typeof v.toId === "string" && v.toId) ||
      (typeof v.toMemberId === "string" && v.toMemberId) ||
      "";
    const kind =
      v.kind === "PARENT" || v.kind === "SPOUSE"
        ? v.kind
        : v.type === "PARENT" || v.type === "SPOUSE"
          ? v.type
          : null;
    if (fromId && toId && kind) {
      return { clientRef, fromId, toId, kind } as {
        clientRef: string;
        fromId: string;
        toId: string;
        kind: "PARENT" | "SPOUSE";
      };
    }
  }
  return null;
}

export function selectBuildTree(state: unknown): {
  nodes: unknown[];
  edges: unknown[];
} {
  const fs = getFamilyState(state);
  const origin = fs.origin;
  if (!origin) return { nodes: [], edges: [] };

  const dirty = normalizeDirty(fs.dirty);

  // members map
  const memberMap = new Map<string, ITreeMember>();
  for (const m of origin.members ?? []) {
    memberMap.set(m.id, { ...m });
  }
  // apply updates
  for (const [id, partial] of (dirty.updated as any).entries()) {
    const prev = memberMap.get(id);
    if (prev) {
      memberMap.set(id, { ...prev, ...(partial as Partial<ITreeMember>) });
    }
  }
  // created members
  for (const [key, value] of (dirty.created as any).entries()) {
    const m = value as ITreeMember & { clientRef?: string };
    const id =
      (typeof m?.id === "string" && m.id) ||
      (typeof m?.clientRef === "string" && m.clientRef) ||
      String(key);
    memberMap.set(id, { ...m, id });
  }

  const members = Array.from(memberMap.values());

  // relationships
  const deleted = new Set(
    Array.from(dirty.deletedRelations as any).map((v: unknown) => String(v)),
  );
  const baseRels = (origin.relationships ?? []).filter(
    (r) => !deleted.has(r.id),
  );
  const createdRels: ITreeRelationship[] = [];
  for (const [key, value] of (dirty.createdRelations as any).entries()) {
    const rel = toDirtyRelation(value, String(key));
    if (rel) {
      createdRels.push({
        id: rel.clientRef,
        fromId: rel.fromId,
        toId: rel.toId,
        kind: rel.kind,
      });
    }
  }
  const combinedRels: ITreeRelationship[] = [...baseRels, ...createdRels];

  // positions
  const positions: Record<string, { x: number; y: number }> = {
    ...(origin.positions ?? {}),
  };
  if (dirty.layout) {
    for (const [k, v] of Object.entries(dirty.layout)) {
      positions[k] = v;
    }
  }

  const nodes = members.map((m) => ({
    id: m.id,
    type: "familyNode",
    position: positions[m.id] ?? { x: 0, y: 0 },
    data: {
      ...m,
      placeholder: m.status === "UNKNOWN",
    },
  }));

  const edges = materializeRelationships(combinedRels).map((r) => ({
    id: r.id,
    source: r.fromId,
    target: r.toId,
    type: "smoothstep",
  }));

  return { nodes, edges };
}

export function selectRole(state: unknown): ITreeData["role"] | null {
  const fs = getFamilyState(state);
  return fs.origin?.role ?? null;
}

export function selectDirty(state: unknown): DirtySet {
  const fs = getFamilyState(state);
  return normalizeDirty(fs.dirty);
}

export function selectSaveState(state: unknown): string {
  const fs = getFamilyState(state);
  return fs.status ?? "loading";
}

