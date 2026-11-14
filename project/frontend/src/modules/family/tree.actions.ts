"use server";

import { ITreeData, ITreeMember } from "@/types/tree.types";
import { layoutTree } from "@/lib/family/derive";
import { apiRequest } from "@/lib/api/http.client";
import { apiClient } from "@/lib/api/api-client.lib";

type FamilyRead = {
  id: string;
  groupId?: string;
  members?: ITreeMember[];
  relationships?: ITreeData["relationships"];
  positions?: Record<string, { x: number; y: number }>;
  generation?: number;
};

type GroupRead = {
  group?: { id: string; name: string; role: ITreeData["role"] };
};

export async function getFamilyTreeAction(
  groupId: string,
): Promise<ITreeData | null> {
  try {
    const familyRes = await apiRequest<FamilyRead>(
      apiClient.family.getFamily.url(groupId),
      {
        method: apiClient.family.getFamily.method,
      },
    );
    const groupRes = await apiRequest<GroupRead>(
      apiClient.groupFamily.getDetail.url(groupId),
      {
        method: apiClient.groupFamily.getDetail.method,
      },
    );

    const f = familyRes && "data" in familyRes ? familyRes.data : undefined;
    const group =
      groupRes && "data" in groupRes ? groupRes.data?.group : undefined;
    if (!f || !group) return null;

    const members = f.members ?? [];
    const relationships = f.relationships ?? [];
    const positions =
      f.positions && Object.keys(f.positions).length > 0
        ? f.positions
        : layoutTree(members, relationships);

    return {
      familyId: f.id,
      groupId: f.groupId ?? groupId,
      members,
      relationships,
      positions,
      generation: f.generation ?? 1,
      role: group.role,
      groupName: group.name,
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
      apiClient.family.searchMembers.url(groupId),
      {
        method: apiClient.family.searchMembers.method,
        query: { q },
      },
    );
    const data = res && "data" in res ? res.data : undefined;
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
