/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { API_PREFIX } from "@/lib/api/api-client.lib";
import { clearMocks, matchMockRequest } from "./registry";
import { resetMockDb, mockDb } from "./db";
import { installWireframeMocks } from "./index";

describe("group mock handler", () => {
  beforeEach(() => {
    clearMocks();
    resetMockDb();
    installWireframeMocks();
  });
  afterEach(() => clearMocks());

  it("creates a group for a fresh user", async () => {
    const res = await matchMockRequest(
      "POST",
      `${API_PREFIX}/group-family`,
      { name: "Nhà mới" },
      { "x-user-id": "u2" },
    );
    expect((res as any).success).toBe(true);
    expect((res as any).code).toBe(200);
    const data = (res as any).data;
    expect(data.role).toBe("OWNER");
    expect(typeof data.id).toBe("string");
    expect(data.name).toBe("Nhà mới");
    const user = mockDb.users.find((u) => u.id === "u2");
    expect(user?.groupId).toBe(data.id);
  });

  it("returns 409 for user with existing group", async () => {
    const res = await matchMockRequest(
      "POST",
      `${API_PREFIX}/group-family`,
      { name: "Nhà mới" },
      { "x-user-id": "u1" },
    );
    expect((res as any).success).toBe(false);
    expect((res as any).code).toBe(409);
    expect((res as any).message).toBe("Tài khoản đã có cây gia phả");
    expect((res as any).data).toEqual({
      existingGroupId: "grp_demo",
      existingGroupName: "Nhà họ Nguyễn – Trần",
    });
    expect((res as any).errors).toEqual({ group: ["ONE_TREE_PER_ACCOUNT"] });
  });

  it("updates member role to EDITOR/VIEWER for OWNER caller", async () => {
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/group-member/mem_demo`,
      { role: "EDITOR" },
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.code).toBe(200);
    const gm = mockDb.groupMembers.find((m) => m.membershipId === "mem_demo");
    expect(gm?.role).toBe("EDITOR");
  });

  it("blocks OWNER role assignment with 400", async () => {
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/group-member/mem_demo`,
      { role: "OWNER" },
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(false);
    expect(res.code).toBe(400);
  });

  it("returns 403 when caller is not OWNER", async () => {
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/group-member/mem_demo`,
      { role: "EDITOR" },
      { Authorization: "Bearer mock.demo" },
    )) as any;
    expect(res.success).toBe(false);
    expect(res.code).toBe(403);
  });

  it("updates member role to VIEWER for OWNER caller", async () => {
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/group-member/mem_demo`,
      { role: "VIEWER" },
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.code).toBe(200);
    const gm = mockDb.groupMembers.find((m) => m.membershipId === "mem_demo");
    expect(gm?.role).toBe("VIEWER");
  });

  it("transfers ownership and swaps roles", async () => {
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/group-family/grp_demo/transfer-ownership`,
      { memberId: "mem_demo" },
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.code).toBe(200);
    const oldOwner = mockDb.groupMembers.find((m) => m.userId === "owner_demo");
    const newOwner = mockDb.groupMembers.find((m) => m.userId === "demo");
    expect(oldOwner?.role).toBe("EDITOR");
    expect(newOwner?.role).toBe("OWNER");
    const group = mockDb.groups.find((g) => g.id === "grp_demo");
    expect(group?.ownerId).toBe("demo");
  });

  it("transfer-ownership returns 403 for non-OWNER caller", async () => {
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/group-family/grp_demo/transfer-ownership`,
      { memberId: "mem_owner_demo" },
      { "x-user-id": "demo" },
    )) as any;
    expect(res.success).toBe(false);
    expect(res.code).toBe(403);
  });

  it("pins own member node with media snapshot", async () => {
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/group-family/grp_demo/pin`,
      { memberId: "m6", mediaId: "ph_1" },
      { "x-user-id": "u1" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.code).toBe(200);
    const treeRes = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/family/grp_demo?__mockToken=mock.u1`,
      null,
    )) as any;
    const m6 = treeRes.data.members.find((m: any) => m.id === "m6");
    expect(m6.mediaId).toBe("ph_1");
  });

  it("pin returns 403 for other member node", async () => {
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/group-family/grp_demo/pin`,
      { memberId: "m7", mediaId: "ph_1" },
      { "x-user-id": "u1" },
    )) as any;
    expect(res.success).toBe(false);
    expect(res.code).toBe(403);
  });

  it("pin is snapshot: changing media keeps member mediaId", async () => {
    await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/group-family/grp_demo/pin`,
      { memberId: "m6", mediaId: "ph_1" },
      { "x-user-id": "u1" },
    );
    const before = mockDb.media.find((p) => p.id === "ph_1");
    if (before) before.url = "https://media.mock/changed.png";
    const treeRes = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/family/grp_demo?__mockToken=mock.u1`,
      null,
    )) as any;
    const m6 = treeRes.data.members.find((m: any) => m.id === "m6");
    expect(m6.mediaId).toBe("ph_1");
  });
});

