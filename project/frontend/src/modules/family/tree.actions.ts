"use server";

import { ITreeData, ITreeMember, ChangeOperation } from "@/types/tree.types";
import { layoutTree, applyIdMap } from "@/lib/family/derive";
import { apiRequest } from "@/lib/api/http.client";
import { apiClient } from "@/lib/api/api-client.lib";
import { ServiceError } from "@/lib/res/service-error";

type FamilyRead = {
  id: string;
  familyId?: string;
  groupId?: string;
  members?: ITreeMember[];
  relationships?: ITreeData["relationships"];
  positions?: Record<string, { x: number; y: number }>;
  generation?: number;
  role?: ITreeData["role"];
  groupName?: string;
  media?: { id: string; url: string }[];
};

type GroupRead = {
  group?: { id: string; name: string; role: ITreeData["role"] };
  id?: string;
  name?: string;
  role?: ITreeData["role"];
  groupMembers?: Array<
    | {
        membershipId: string;
        userId: string;
        name: string;
        role: ITreeData["role"];
      }
    | {
        membershipId?: string;
        id?: string;
        member?: {
          userProfile?: {
            id?: string;
            userId?: string;
            fullName?: string;
          } | null;
        };
        role: ITreeData["role"];
      }
  >;
};

export async function getFamilyTreeAction(
  groupId: string,
): Promise<ITreeData | null> {
  try {
    const familyRes = await apiRequest<FamilyRead>(
      apiClient.tree.getFamily.url(groupId),
      {
        method: apiClient.tree.getFamily.method,
      },
    );
    const groupRes = await apiRequest<GroupRead>(
      apiClient.groupFamily.getDetail.url(groupId),
      {
        method: apiClient.groupFamily.getDetail.method,
      },
    );

    const f = familyRes && "data" in familyRes ? familyRes.data : undefined;
    const group = (
      groupRes && "data" in groupRes
        ? (groupRes.data?.group ?? groupRes.data)
        : undefined
    ) as { id: string; name: string; role: ITreeData["role"] } | undefined;
    if (!f || !group) return null;

    const members = f.members ?? [];
    const relationships = f.relationships ?? [];
    const positions =
      f.positions && Object.keys(f.positions).length > 0
        ? f.positions
        : layoutTree(members, relationships);

    const rawGroupMembers =
      groupRes && "data" in groupRes ? groupRes.data?.groupMembers : undefined;
    const groupMembers = Array.isArray(rawGroupMembers)
      ? rawGroupMembers.map((gm) => {
          const nested = (
            gm as {
              member?: {
                userProfile?: {
                  id?: string;
                  userId?: string;
                  fullName?: string;
                } | null;
              };
            }
          ).member?.userProfile;
          return {
            membershipId:
              (gm as { membershipId?: string }).membershipId ??
              (gm as { id?: string }).id ??
              nested?.id ??
              "",
            userId: (gm as { userId?: string }).userId ?? nested?.userId ?? "",
            name: (gm as { name?: string }).name ?? nested?.fullName ?? "",
            role: gm.role,
          };
        })
      : undefined;

    return {
      familyId: f.id,
      groupId: f.groupId ?? groupId,
      members,
      nodes: members,
      relationships,
      positions,
      generation: f.generation ?? 1,
      role: group.role,
      groupName: group.name,
      groupMembers,
      media: f.media,
    };
  } catch {
    return null;
  }
}

export async function searchMembersAction(
  groupId: string,
  q: string,
): Promise<ITreeMember[]> {
  try {
    const res = await apiRequest<ITreeMember[]>(
      apiClient.node.searchMembers.url(groupId),
      {
        method: apiClient.node.searchMembers.method,
        query: { q },
      },
    );
    const data = res && "data" in res ? res.data : undefined;
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export type ApplyChangesResult =
  | { ok: true; tree: ITreeData }
  | { ok: false; kind: "conflict"; currentGeneration: number }
  | { ok: false; kind: "error"; message: string };

export async function applyChangesAction(
  groupId: string,
  req: {
    familyId: string;
    baseGeneration: number;
    operations: ChangeOperation[];
  },
): Promise<ApplyChangesResult> {
  try {
    const res = await apiRequest<{
      generation: number;
      idMap?: Record<string, string>;
      tree?: FamilyRead;
    }>(apiClient.tree.applyChanges.url(groupId), {
      method: apiClient.tree.applyChanges.method,
      body: req,
    });

    const data = res && "data" in res ? res.data : undefined;
    const f = data?.tree;
    const members = f?.members ?? [];
    const relationships = f?.relationships ?? [];
    const positions =
      f?.positions && Object.keys(f.positions).length > 0
        ? f.positions
        : layoutTree(members, relationships);

    let tree: ITreeData = {
      familyId: f?.id ?? f?.familyId ?? `fam_${groupId}`,
      groupId: f?.groupId ?? groupId,
      members,
      nodes: members,
      relationships,
      positions,
      generation: f?.generation ?? data?.generation ?? 1,
      role: (f?.role as ITreeData["role"]) ?? "EDITOR",
      groupName: f?.groupName ?? "",
    };

    const idMap = data?.idMap ?? {};
    if (Object.keys(idMap).length > 0) {
      tree = applyIdMap(tree, idMap);
    }

    return { ok: true, tree };
  } catch (err: unknown) {
    if (err instanceof ServiceError) {
      if (err.statusCode === 409) {
        const cg = (
          err.data as { currentGeneration?: number } | null | undefined
        )?.currentGeneration;
        return {
          ok: false,
          kind: "conflict",
          currentGeneration: Number(cg ?? 0),
        };
      }
      return { ok: false, kind: "error", message: err.message };
    }
    return {
      ok: false,
      kind: "error",
      message: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

export async function assignMediaAction(
  groupId: string,
  memberId: string,
  mediaId: string,
) {
  try {
    const res = await apiRequest<{
      memberId: string;
      mediaId: string;
      avatarUrl?: string | null;
    }>(apiClient.node.updatePhoto.url(groupId, memberId), {
      method: apiClient.node.updatePhoto.method,
      body: { mediaId },
    });

    if (res && "data" in res && res.data != undefined) {
      return { success: true, message: res.message, data: res.data } as const;
    }
    return null;
  } catch (err: unknown) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message } as const;
    }
    return {
      success: false,
      message: err instanceof Error ? err.message : "Unknown error",
    } as const;
  }
}
