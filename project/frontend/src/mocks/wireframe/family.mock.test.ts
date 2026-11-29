/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { API_PREFIX } from "@/lib/api/api-client.lib";
import { clearMocks, matchMockRequest } from "./registry";
import { resetMockDb } from "./db";
import { installWireframeMocks } from "./index";

type Envelope = {
  success: boolean;
  code: number;
  message?: string;
  data?: any;
  errors?: Record<string, string[]>;
};

describe("family mock handlers", () => {
  beforeEach(() => {
    clearMocks();
    resetMockDb();
    installWireframeMocks();
  });
  afterEach(() => clearMocks());

  it("reads family with generation 1 and ACTIVE members without localId", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/family/grp_demo?__mockToken=mock.u1`,
      null,
    )) as Envelope;
    expect(res.success).toBe(true);
    expect(res.code).toBe(200);
    const data = res.data;
    expect(data.generation).toBe(1);
    expect(Array.isArray(data.members)).toBe(true);
    expect(data.members.length).toBe(7);
    for (const m of data.members) {
      expect(m.status).toBe("ACTIVE");
      expect(m.localId).toBeUndefined();
    }
    expect(data.positions).toBeTruthy();
  });

  it("group-family returns OWNER for u1", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/group-family/grp_demo?__mockToken=mock.u1`,
      null,
    )) as Envelope;
    expect(res.success).toBe(true);
    expect(res.data.role).toBe("OWNER");
  });

  it("group-family returns VIEWER for demo", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/group-family/grp_demo?__mockToken=mock.demo`,
      null,
    )) as Envelope;
    expect(res.success).toBe(true);
    expect(res.data.role).toBe("VIEWER");
  });

  it("group-family returns 403 for outsider", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/group-family/grp_demo?__mockToken=mock.u2`,
      null,
    )) as Envelope;
    expect(res.success).toBe(false);
    expect(res.code).toBe(403);
  });

  it("group-family returns flat groupMembers matching db seed", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/group-family/grp_demo?__mockToken=mock.u1`,
      null,
    )) as Envelope;
    expect(res.success).toBe(true);
    const members = res.data.groupMembers;
    expect(Array.isArray(members)).toBe(true);
    expect(members.length).toBe(3);

    const u1 = members.find((m: any) => m.userId === "u1");
    expect(u1).toBeDefined();
    expect(u1.membershipId).toBe("mem_u1");
    expect(u1.name).toBe("Nguyễn Thanh Hà");
    expect(u1.role).toBe("OWNER");
    expect(u1.member).toBeUndefined();
    expect(u1.pinnedMemberId).toBeNull();
  });

  it("assigns media to member for EDITOR/OWNER", async () => {
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/family/grp_demo/members/m1/media`,
      { mediaId: "ph_2" },
      { "x-user-id": "u1" },
    )) as any;
    expect(res.success).toBe(true);
    const treeRes = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/family/grp_demo?__mockToken=mock.u1`,
      null,
    )) as any;
    const m1 = treeRes.data.members.find((m: any) => m.id === "m1");
    expect(m1.mediaId).toBe("ph_2");
  });

  it("assign media returns 403 for VIEWER", async () => {
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/family/grp_demo/members/m1/media`,
      { mediaId: "ph_2" },
      { Authorization: "Bearer mock.demo" },
    )) as any;
    expect(res.success).toBe(false);
    expect(res.code).toBe(403);
  });
});

