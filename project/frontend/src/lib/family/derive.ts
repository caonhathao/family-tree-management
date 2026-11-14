import {
  ITreeData,
  ITreeMember,
  ITreeRelationship,
  ChangeOperation,
  DirtySet,
  IDirtyRelation,
} from "@/types/tree.types";

export type { DirtySet } from "@/types/tree.types";

const NODE_WIDTH = 150;
const NODE_HEIGHT = 50;
const SPOUSE_GAP = 24;
const SIBLING_GAP = 40;
const RANK_SEP = 160;

export function computeGenerations(
  members: ITreeMember[],
  relationships: ITreeRelationship[],
): Record<string, number> {
  const memberIds = members.map((m) => m.id);
  const idSet = new Set(memberIds);
  const children = new Map<string, string[]>();
  const parents = new Map<string, string[]>();
  for (const id of memberIds) {
    children.set(id, []);
    parents.set(id, []);
  }
  for (const r of relationships) {
    if (r.kind !== "PARENT") continue;
    if (!idSet.has(r.fromId) || !idSet.has(r.toId)) continue;
    if (r.fromId === r.toId) continue;
    children.get(r.fromId)!.push(r.toId);
    parents.get(r.toId)!.push(r.fromId);
  }

  // in-degree (number of parents)
  const inDegree = new Map<string, number>();
  for (const id of memberIds) inDegree.set(id, parents.get(id)!.length);

  // Kahn's algorithm to find nodes that are part of cycles.
  const queue: string[] = [];
  const inDegWork = new Map(inDegree);
  for (const id of memberIds) {
    if (inDegWork.get(id) === 0) queue.push(id);
  }
  const removed = new Set<string>();
  while (queue.length > 0) {
    const n = queue.shift()!;
    removed.add(n);
    for (const c of children.get(n)!) {
      const v = inDegWork.get(c)! - 1;
      inDegWork.set(c, v);
      if (v === 0) queue.push(c);
    }
  }
  const cycleNodes = new Set<string>();
  for (const id of memberIds) {
    if (!removed.has(id)) cycleNodes.add(id);
  }

  // BFS levels. Cycle nodes and original roots start at 0.
  const gen: Record<string, number> = {};
  const visited = new Set<string>();
  const bfsQueue: string[] = [];
  for (const id of memberIds) {
    if (cycleNodes.has(id) || inDegree.get(id) === 0) {
      gen[id] = 0;
      visited.add(id);
      bfsQueue.push(id);
    }
  }
  while (bfsQueue.length > 0) {
    const n = bfsQueue.shift()!;
    for (const c of children.get(n)!) {
      if (visited.has(c)) continue;
      gen[c] = (gen[n] ?? 0) + 1;
      visited.add(c);
      bfsQueue.push(c);
    }
  }
  for (const id of memberIds) {
    if (!(id in gen)) gen[id] = 0;
  }
  return gen;
}

export function materializeRelationships(
  relationships: ITreeRelationship[],
): ITreeRelationship[] {
  const out: ITreeRelationship[] = [];
  for (const r of relationships) {
    out.push({ ...r });
    out.push({
      id: `${r.id}__rev`,
      fromId: r.toId,
      toId: r.fromId,
      kind: r.kind,
    });
  }
  return out;
}

function getSpouseOf(
  id: string,
  relationships: ITreeRelationship[],
): string | null {
  for (const r of relationships) {
    if (r.kind !== "SPOUSE") continue;
    if (r.fromId === id) return r.toId;
    if (r.toId === id) return r.fromId;
  }
  return null;
}

function getChildrenOf(
  id: string,
  relationships: ITreeRelationship[],
  spouseId: string | null,
): string[] {
  const children: string[] = [];
  for (const r of relationships) {
    if (r.kind !== "PARENT") continue;
    if (r.fromId === id) {
      if (!children.includes(r.toId)) children.push(r.toId);
    }
  }
  if (spouseId) {
    for (const r of relationships) {
      if (r.kind !== "PARENT") continue;
      if (r.fromId === spouseId) {
        if (!children.includes(r.toId)) children.push(r.toId);
      }
    }
  }
  return children;
}

export function layoutTree(
  members: ITreeMember[],
  relationships: ITreeRelationship[],
): Record<string, { x: number; y: number }> {
  const memberMap = new Map(members.map((m) => [m.id, m] as const));
  const generations = computeGenerations(members, relationships);
  const allIds = members.map((m) => m.id);
  const idSet = new Set(allIds);

  const getSpouseOfFn = (id: string) => getSpouseOf(id, relationships);

  const getChildrenOfFn = (id: string, spouse: string | null) => {
    const ownKids = getChildrenOf(id, relationships, null);
    if (spouse) {
      const spouseKids = getChildrenOf(spouse, relationships, null);
      for (const c of spouseKids) {
        if (!ownKids.includes(c)) ownKids.push(c);
      }
    }
    return ownKids;
  };

  const isMale = (id: string): boolean => memberMap.get(id)?.gender === "MALE";

  const sortChildren = (ids: string[]): string[] => {
    return [...ids].sort((a, b) => {
      const ma = memberMap.get(a);
      const mb = memberMap.get(b);
      if (ma?.dateOfBirth && mb?.dateOfBirth) {
        return (
          new Date(ma.dateOfBirth).getTime() -
          new Date(mb.dateOfBirth).getTime()
        );
      }
      const genCompare = (Number(isMale(a)) - Number(isMale(b))) * -1;
      if (genCompare !== 0) return genCompare;
      return (ma?.fullName ?? "").localeCompare(mb?.fullName ?? "");
    });
  };

  const measureSubtree = (id: string, visited: Set<string>): number => {
    if (visited.has(id)) return NODE_WIDTH;
    visited.add(id);
    const spouse = getSpouseOfFn(id);

    const ownKids = getChildrenOfFn(id, spouse);
    if (spouse) {
      // ensure merged already
    }
    const kids = sortChildren(
      ownKids.filter((c) => c !== id && c !== spouse && !visited.has(c)),
    );

    if (kids.length === 0) {
      return spouse ? NODE_WIDTH * 2 + SPOUSE_GAP : NODE_WIDTH;
    }

    const childWidths = kids.map((c) => measureSubtree(c, visited));
    const childrenTotal =
      childWidths.reduce((a, b) => a + b, 0) +
      SIBLING_GAP * (childWidths.length - 1);
    const selfWidth = spouse ? NODE_WIDTH * 2 + SPOUSE_GAP : NODE_WIDTH;
    return Math.max(childrenTotal, selfWidth);
  };

  const positions = new Map<string, { x: number; y: number }>();

  const layoutSubtree = (
    id: string,
    cx: number,
    visited: Set<string>,
  ): number => {
    if (visited.has(id)) return 0;
    visited.add(id);

    const gen = generations[id] ?? 0;
    const y = gen * RANK_SEP;

    const spouse = getSpouseOfFn(id);

    if (spouse && !visited.has(spouse)) {
      visited.add(spouse);
      positions.set(id, {
        x: cx - (NODE_WIDTH + SPOUSE_GAP) / 2,
        y,
      });
      positions.set(spouse, {
        x: cx + (NODE_WIDTH + SPOUSE_GAP) / 2,
        y,
      });
    } else {
      positions.set(id, { x: cx, y });
    }

    const ownKids = getChildrenOfFn(id, spouse);
    const kids = sortChildren(
      ownKids.filter((c) => c !== id && c !== spouse && !visited.has(c)),
    );

    if (kids.length === 0) return NODE_HEIGHT;

    const subs = kids.map((k) => {
      const w = measureSubtree(k, new Set());
      return { id: k, width: w };
    });
    const total =
      subs.reduce((a, s) => a + s.width, 0) + SIBLING_GAP * (subs.length - 1);

    let cursor = cx - total / 2;
    for (const s of subs) {
      const childCx = cursor + s.width / 2;
      layoutSubtree(s.id, childCx, visited);
      cursor += s.width + SIBLING_GAP;
    }

    return NODE_HEIGHT;
  };

  const hasParent = (id: string): boolean => {
    for (const r of relationships) {
      if (r.kind === "PARENT" && r.toId === id) return true;
    }
    return false;
  };

  const roots = allIds.filter((id) => !hasParent(id));

  const rootWidths = roots.map((r) => {
    const w = measureSubtree(r, new Set());
    return { id: r, width: w };
  });
  const rootsTotal =
    rootWidths.reduce((a, s) => a + s.width, 0) +
    SIBLING_GAP * Math.max(0, rootWidths.length - 1);

  let rootCursor = -rootsTotal / 2;
  const visitedGlobal = new Set<string>();
  const rootList =
    rootWidths.length > 0
      ? rootWidths
      : allIds.map((id) => ({ id, width: NODE_WIDTH * 2 }));

  for (const r of rootList) {
    const cx = rootCursor + r.width / 2;
    rootCursor += r.width + SIBLING_GAP;
    layoutSubtree(r.id, cx, visitedGlobal);
  }

  // Convert center positions to top-left node positions (matches original node.position).
  const result: Record<string, { x: number; y: number }> = {};
  for (const [id, pos] of positions) {
    result[id] = { x: pos.x - NODE_WIDTH / 2, y: pos.y - NODE_HEIGHT / 2 };
  }
  // Ensure all members present.
  for (const m of members) {
    if (!result[m.id]) {
      const g = generations[m.id] ?? 0;
      result[m.id] = { x: 0, y: g * RANK_SEP - NODE_HEIGHT / 2 };
    }
  }
  return result;
}

function toDirtyRelation(
  value: unknown,
  fallbackKey: string,
): IDirtyRelation | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const clientRef =
    (typeof v.clientRef === "string" && v.clientRef) ||
    (typeof v.id === "string" && v.id.startsWith("tmp")
      ? (v.id as string)
      : "") ||
    fallbackKey;
  const fromId =
    (typeof v.fromId === "string" && v.fromId) ||
    (typeof v.fromMemberId === "string" && v.fromMemberId) ||
    "";
  const toId =
    (typeof v.toId === "string" && v.toId) ||
    (typeof v.toMemberId === "string" && v.toMemberId) ||
    "";
  const kind =
    (v.kind === "PARENT" || v.kind === "SPOUSE" ? v.kind : null) ||
    (v.type === "PARENT" || v.type === "SPOUSE"
      ? (v.type as "PARENT" | "SPOUSE")
      : null);
  if (!fromId || !toId || !kind) return null;
  return { clientRef, fromId, toId, kind };
}

function toArray<T>(v: unknown): T[] {
  if (v == null) return [];
  if (Array.isArray(v)) return v as T[];
  if (v instanceof Set) return Array.from(v) as T[];
  if (v instanceof Map) return Array.from(v.values()) as T[];
  return [];
}

function toMapEntries(v: unknown): Array<[string, unknown]> {
  if (v instanceof Map) return Array.from(v.entries());
  if (Array.isArray(v)) return v.map((item, i) => [String(i), item]);
  if (v && typeof v === "object")
    return Object.entries(v as Record<string, unknown>);
  return [];
}

export function buildOperations(
  origin: ITreeData,
  dirty: DirtySet,
): ChangeOperation[] {
  const ops: ChangeOperation[] = [];

  // created members
  for (const [key, value] of toMapEntries(dirty.created)) {
    const m = value as ITreeMember & { clientRef?: string };
    const clientRef = (typeof m?.clientRef === "string" && m.clientRef) || key;
    const data: Record<string, unknown> = {
      ...(m as unknown as Record<string, unknown>),
    };
    delete data.id;
    delete data.clientRef;
    delete data.localId;
    delete data.generation;
    ops.push({
      type: "MEMBER_CREATE",
      clientRef,
      data: data as Omit<ITreeMember, "id">,
    });
  }

  // created relations
  const createdRels: unknown[] = Array.isArray(dirty.createdRelations)
    ? dirty.createdRelations
    : dirty.createdRelations instanceof Set
      ? Array.from(dirty.createdRelations)
      : dirty.createdRelations instanceof Map
        ? Array.from(dirty.createdRelations.values())
        : [];
  // If createdRelations is a Map keyed by clientRef with value possibly scalar, handle entries:
  if (
    dirty.createdRelations instanceof Map &&
    createdRels.length === dirty.createdRelations.size &&
    createdRels.every((x) => typeof x === "object" && x !== null)
  ) {
    // ok
  } else if (dirty.createdRelations instanceof Map) {
    // fallback already values
  }
  for (const [key, value] of toMapEntries(dirty.createdRelations)) {
    // skip if we already pushed via array path? Guard: only process if not already
    void key;
    const rel = toDirtyRelation(value, key);
    if (!rel) continue;
    // avoid duplicate when createdRelations was array handled above? We iterate map/array uniformly via toMapEntries; for arrays it maps index->item, fine.
    ops.push({
      type: "RELATION_CREATE",
      clientRef: rel.clientRef,
      fromId: rel.fromId,
      toId: rel.toId,
      kind: rel.kind,
    });
  }
  // If createdRelations was an array, toMapEntries converts to index->item, good. But we also ran loop above? We used createdRels unused; remove duplicate by clearing? We already only one loop. Good.

  // updated members
  for (const [key, value] of toMapEntries(dirty.updated)) {
    const id = key;
    const data = { ...(value as Partial<ITreeMember>) };
    delete (data as Record<string, unknown>).localId;
    delete (data as Record<string, unknown>).generation;
    ops.push({
      type: "MEMBER_UPDATE",
      id,
      data: data as Partial<ITreeMember>,
    });
  }

  // deleted relations
  const deleted = toArray<string>(dirty.deletedRelations);
  for (const id of deleted) {
    ops.push({ type: "RELATION_DELETE", id: String(id) });
  }

  // layout
  if (dirty.layout) {
    const positions = Object.entries(dirty.layout).map(([memberId, pos]) => ({
      memberId,
      x: pos.x,
      y: pos.y,
    }));
    ops.push({ type: "LAYOUT_SAVE", positions });
  }

  return ops;
}

export function applyIdMap(
  tree: ITreeData,
  idMap: Record<string, string>,
): ITreeData {
  const mapId = (id: string) => (id in idMap ? idMap[id] : id);
  return {
    ...tree,
    members: tree.members.map((m) => ({ ...m, id: mapId(m.id) })),
    relationships: tree.relationships.map((r) => ({
      ...r,
      fromId: mapId(r.fromId),
      toId: mapId(r.toId),
    })),
  };
}
