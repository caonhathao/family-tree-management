import { beforeEach, describe, expect, it, vi } from "vitest";

import { apiClient } from "@/lib/api/api-client.lib";
import { layoutTree } from "@/lib/family/derive";

vi.mock("@/lib/api/http.client", () => ({
  apiRequest: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: vi.fn(() => undefined) })),
  headers: vi.fn(async () => ({ get: vi.fn(() => null) })),
}));

import { apiRequest } from "@/lib/api/http.client";
import {
  assignMediaAction,
  getFamilyTreeAction,
  searchMembersAction,
} from "./tree.actions";

describe("tree actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getFamilyTreeAction maps responses to ITreeData", async () => {
    vi.mocked(apiRequest)
      .mockResolvedValueOnce({
        success: true,
        code: 200,
        message: "OK",
        data: {
          id: "fam_demo",
          groupId: "grp_demo",
          members: [
            { id: "m1", fullName: "A", gender: "MALE", status: "ACTIVE" },
          ],
          relationships: [],
          positions: {},
          generation: 2,
        },
      } as never)
      .mockResolvedValueOnce({
        success: true,
        code: 200,
        message: "OK",
        data: { group: { id: "grp_demo", name: "Nhà họ", role: "OWNER" } },
      } as never);

    const tree = await getFamilyTreeAction("grp_demo");
    expect(apiRequest).toHaveBeenNthCalledWith(
      1,
      apiClient.tree.getFamily.url("grp_demo"),
      expect.objectContaining({ method: apiClient.tree.getFamily.method }),
    );
    expect(tree).not.toBeNull();
    expect(tree?.familyId).toBe("fam_demo");
    expect(tree?.role).toBe("OWNER");
    expect(tree?.groupName).toBe("Nhà họ");
    // positions defaulted via layoutTree when empty
    expect(tree?.positions).toEqual(
      layoutTree(tree!.members, tree!.relationships),
    );
  });

  it("getFamilyTreeAction returns null on error", async () => {
    vi.mocked(apiRequest).mockRejectedValue(new Error("boom"));
    const tree = await getFamilyTreeAction("grp_demo");
    expect(tree).toBeNull();
  });

  it("getFamilyTreeAction accepts flat and nested groupMembers", async () => {
    vi.mocked(apiRequest)
      .mockResolvedValueOnce({
        success: true,
        code: 200,
        message: "OK",
        data: {
          id: "fam_demo",
          groupId: "grp_demo",
          members: [],
          relationships: [],
          positions: {},
          generation: 1,
        },
      } as never)
      .mockResolvedValueOnce({
        success: true,
        code: 200,
        message: "OK",
        data: {
          group: { id: "grp_demo", name: "Nhà họ", role: "OWNER" },
          groupMembers: [
            {
              membershipId: "m_flat",
              userId: "u_flat",
              name: "Flat",
              role: "EDITOR",
            },
            {
              member: {
                userProfile: {
                  id: "u_nested",
                  userId: "u_nested",
                  fullName: "Nested",
                },
              },
              role: "VIEWER",
            },
          ],
        },
      } as never);

    const tree = await getFamilyTreeAction("grp_demo");
    expect(tree?.groupMembers).toEqual([
      {
        membershipId: "m_flat",
        userId: "u_flat",
        name: "Flat",
        role: "EDITOR",
      },
      {
        membershipId: "u_nested",
        userId: "u_nested",
        name: "Nested",
        role: "VIEWER",
      },
    ]);
  });

  it("searchMembersAction returns members array", async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      success: true,
      code: 200,
      message: "OK",
      data: [{ id: "m1", fullName: "A", gender: "MALE", status: "ACTIVE" }],
    } as never);
    const members = await searchMembersAction("grp_demo", "A");
    expect(apiRequest).toHaveBeenCalledWith(
      apiClient.node.searchMembers.url("grp_demo"),
      expect.objectContaining({
        method: apiClient.node.searchMembers.method,
        query: { q: "A" },
      }),
    );
    expect(members).toHaveLength(1);
  });

  it("assignMediaAction calls node photo endpoint", async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      success: true,
      code: 200,
      message: "OK",
      data: { memberId: "m1", mediaId: "ph_1" },
    } as never);

    const res = await assignMediaAction("grp_demo", "m1", "ph_1");

    expect(apiRequest).toHaveBeenCalledWith(
      apiClient.node.updatePhoto.url("grp_demo", "m1"),
      expect.objectContaining({
        method: apiClient.node.updatePhoto.method,
        body: { mediaId: "ph_1" },
      }),
    );
    expect(res).toMatchObject({ success: true });
  });
});
