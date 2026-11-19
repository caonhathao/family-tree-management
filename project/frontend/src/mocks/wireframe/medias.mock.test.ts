/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { API_PREFIX } from "@/lib/api/api-client.lib";
import { clearMocks, matchMockRequest } from "./registry";
import { mockDb, resetMockDb } from "./db";
import { installWireframeMocks } from "./index";

describe("media/album mock handlers", () => {
  beforeEach(() => {
    clearMocks();
    resetMockDb();
    installWireframeMocks();
  });
  afterEach(() => clearMocks());

  it("list albums for grp_demo returns seed albums", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/albums?__mockToken=mock.u1`,
      null,
    )) as any;
    expect(res.success).toBe(true);
    expect(Array.isArray(res.data)).toBe(true);
    expect(res.data.length).toBe(2);
  });

  it("create album adds", async () => {
    const before = mockDb.albums.length;
    const res = (await matchMockRequest(
      "POST",
      `${API_PREFIX}/albums`,
      { name: "Album mới", groupId: "grp_demo" },
      { "x-user-id": "u1" },
    )) as any;
    expect(res.success).toBe(true);
    expect(mockDb.albums.length).toBe(before + 1);
    expect(res.data.name).toBe("Album mới");
  });

  it("delete album keeps media", async () => {
    const mediaBefore = mockDb.media.length;
    const res = (await matchMockRequest(
      "DELETE",
      `${API_PREFIX}/albums/alb_1`,
      null,
      { "x-user-id": "u1" },
    )) as any;
    expect(res.success).toBe(true);
    expect(mockDb.media.length).toBe(mediaBefore);
    expect(mockDb.albums.find((a: any) => a.id === "alb_1")).toBeUndefined();
  });

  it("soft-delete media appears in trash", async () => {
    await matchMockRequest("DELETE", `${API_PREFIX}/media/ph_1`, null, {
      "x-user-id": "u1",
    });
    const trash = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/groups/grp_demo/trash`,
      null,
      { "x-user-id": "u1" },
    )) as any;
    expect(trash.success).toBe(true);
    const items = trash.data.items ?? trash.data;
    expect(Array.isArray(items)).toBe(true);
    expect(items.some((p: any) => p.id === "ph_1")).toBe(true);
  });

  it("restore removes from trash", async () => {
    await matchMockRequest("DELETE", `${API_PREFIX}/media/ph_1`, null, {
      "x-user-id": "u1",
    });
    await matchMockRequest("POST", `${API_PREFIX}/media/ph_1/restore`, null, {
      "x-user-id": "u1",
    });
    const trash = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/groups/grp_demo/trash`,
      null,
      { "x-user-id": "u1" },
    )) as any;
    const items = trash.data.items ?? trash.data;
    expect(items.some((p: any) => p.id === "ph_1")).toBe(false);
  });

  it("list trash shows soft-deleted media with deleter info", async () => {
    await matchMockRequest("DELETE", `${API_PREFIX}/media/ph_1`, null, {
      "x-user-id": "u1",
    });
    const trash = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/groups/grp_demo/trash`,
      null,
      { "x-user-id": "u1" },
    )) as any;
    expect(trash.success).toBe(true);
    const items = trash.data.items ?? trash.data;
    expect(Array.isArray(items)).toBe(true);
    const item = items.find((p: any) => p.id === "ph_1");
    expect(item).toBeDefined();
    expect(item.deletedBy).toBe("u1");
    expect(item.deleterName).toBeTruthy();
  });

  it("non-owner cannot restore others' deletions", async () => {
    await matchMockRequest("DELETE", `${API_PREFIX}/media/ph_1`, null, {
      "x-user-id": "u1",
    });
    const res = (await matchMockRequest(
      "POST",
      `${API_PREFIX}/media/ph_1/restore`,
      null,
      { "x-user-id": "demo" },
    )) as any;
    expect(res.success).toBe(false);
    expect(res.code).toBe(403);
  });

  it("group owner cannot restore others' deletions", async () => {
    await matchMockRequest("DELETE", `${API_PREFIX}/media/ph_1`, null, {
      "x-user-id": "u1",
    });
    const res = (await matchMockRequest(
      "POST",
      `${API_PREFIX}/media/ph_1/restore`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(false);
    expect(res.code).toBe(403);
  });

  it("permanent delete removes from db", async () => {
    await matchMockRequest("DELETE", `${API_PREFIX}/media/ph_1`, null, {
      "x-user-id": "u1",
    });
    const res = (await matchMockRequest(
      "DELETE",
      `${API_PREFIX}/trash/ph_1`,
      null,
      { "x-user-id": "u1" },
    )) as any;
    expect(res.success).toBe(true);
    expect(mockDb.media.find((p: any) => p.id === "ph_1")).toBeUndefined();
  });

  it("non-owner non-deleter cannot permanent delete", async () => {
    await matchMockRequest("DELETE", `${API_PREFIX}/media/ph_1`, null, {
      "x-user-id": "u1",
    });
    const res = (await matchMockRequest(
      "DELETE",
      `${API_PREFIX}/trash/ph_1`,
      null,
      { "x-user-id": "demo" },
    )) as any;
    expect(res.success).toBe(false);
    expect(res.code).toBe(403);
  });

  it("assign media sets pinnedMemberId on tree member", async () => {
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/media/ph_1/assign`,
      { memberId: "m3" },
      { "x-user-id": "u1" },
    )) as any;
    expect(res.success).toBe(true);
    const tree = mockDb.families["grp_demo"];
    const m3 = tree.members.find((m: any) => m.id === "m3") as any;
    expect(m3.mediaId).toBe("ph_1");
    const media = mockDb.media.find((p: any) => p.id === "ph_1") as any;
    expect(media.pinnedMemberId).toBe("m3");
  });
});

