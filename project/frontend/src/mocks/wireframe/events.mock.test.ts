/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { API_PREFIX } from "@/lib/api/api-client.lib";
import { clearMocks, matchMockRequest } from "./registry";
import { mockDb, resetMockDb } from "./db";
import { installWireframeMocks } from "./index";

describe("event mock handlers", () => {
  beforeEach(() => {
    clearMocks();
    resetMockDb();
    installWireframeMocks();
  });
  afterEach(() => clearMocks());

  it("lists 5 events for grp_demo", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/events?groupId=grp_demo`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(Array.isArray(res.data)).toBe(true);
    expect(res.data.length).toBe(5);
  });

  it("gets event by id", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/events/evt_1`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.data.id).toBe("evt_1");
    expect(Array.isArray(res.data.instances)).toBe(true);
  });

  it("creates an event", async () => {
    const before = mockDb.events.length;
    const res = (await matchMockRequest(
      "POST",
      `${API_PREFIX}/events`,
      {
        groupId: "grp_demo",
        title: "Sự kiện mới",
        type: "OTHER",
        startTime: "2026-12-10T09:00:00.000Z",
        endTime: "2026-12-10T10:00:00.000Z",
        isRecurring: false,
      },
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(mockDb.events.length).toBe(before + 1);
    expect(res.data.title).toBe("Sự kiện mới");
    expect(res.data.id).toBeTruthy();
  });

  it("updates an event", async () => {
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/events/evt_1`,
      { title: "Đã cập nhật" },
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.data.title).toBe("Đã cập nhật");
  });

  it("deletes an event", async () => {
    const res = (await matchMockRequest(
      "DELETE",
      `${API_PREFIX}/events/evt_1`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(mockDb.events.find((e: any) => e.id === "evt_1")).toBeUndefined();
  });

  it("lists instances", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/events/evt_3/instances`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(Array.isArray(res.data)).toBe(true);
    expect(res.data.length).toBeGreaterThan(0);
  });

  it("cancels an instance", async () => {
    const instId = mockDb.events.find((e: any) => e.id === "evt_3")!
      .instances[0].id;
    const res = (await matchMockRequest(
      "PATCH",
      `${API_PREFIX}/events/evt_3/instances/${instId}`,
      {},
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.data.status).toBe("CANCELLED");
  });

  it("filters by from/to", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/events?groupId=grp_demo&from=2026-11-20T00:00:00.000Z&to=2026-11-21T00:00:00.000Z`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.data.length).toBe(1);
  });

  it("returns 404 for missing event", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/events/does-not-exist`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(false);
    expect(res.code).toBe(404);
  });

  it("creates recurring event with instances", async () => {
    const res = (await matchMockRequest(
      "POST",
      `${API_PREFIX}/events`,
      {
        groupId: "grp_demo",
        title: "Lặp",
        type: "OTHER",
        startTime: "2026-12-10T09:00:00.000Z",
        endTime: "2026-12-10T10:00:00.000Z",
        isRecurring: true,
        recurrence: { freq: "DAILY", interval: 1, count: 3 },
      },
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.data.isRecurring).toBe(true);
    expect(res.data.instances.length).toBe(3);
  });
});

