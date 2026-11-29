/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { API_PREFIX } from "@/lib/api/api-client.lib";
import { clearMocks, matchMockRequest } from "./registry";
import { resetMockDb } from "./db";
import { installWireframeMocks } from "./index";

describe("activity mock handlers", () => {
  beforeEach(() => {
    clearMocks();
    resetMockDb();
    installWireframeMocks();
  });
  afterEach(() => clearMocks());

  it("seeds 12 activity entries for grp_demo", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/groups/grp_demo/activity?limit=50`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(Array.isArray(res.data.items)).toBe(true);
    expect(res.data.items.length).toBe(12);
    expect(res.data.nextCursor).toBeNull();
  });

  it("cursor pagination returns next page without duplicates", async () => {
    const first = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/groups/grp_demo/activity?limit=5`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(first.data.items.length).toBe(5);
    const cursor = first.data.nextCursor;
    expect(cursor).toBeTruthy();

    const second = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/groups/grp_demo/activity?cursor=${encodeURIComponent(cursor)}&limit=5`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(second.data.items.length).toBe(5);

    const firstIds = first.data.items.map((a: any) => a.id);
    const secondIds = second.data.items.map((a: any) => a.id);
    const overlap = firstIds.filter((id: string) => secondIds.includes(id));
    expect(overlap).toHaveLength(0);

    // third page consumes remainder
    const cursor2 = second.data.nextCursor;
    const third = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/groups/grp_demo/activity?cursor=${encodeURIComponent(cursor2)}&limit=5`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(third.data.items.length).toBe(2);
    expect(third.data.nextCursor).toBeNull();
  });

  it("filters by action", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/groups/grp_demo/activity?action=PHOTO_HIDDEN&limit=50`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.data.items.length).toBe(1);
    expect(res.data.items[0].action).toBe("PHOTO_HIDDEN");
  });

  it("filters by targetType", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/groups/grp_demo/activity?targetType=PHOTO&limit=50`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    expect(res.success).toBe(true);
    expect(res.data.items.length).toBe(2);
    for (const item of res.data.items) {
      expect(item.targetType).toBe("PHOTO");
    }
  });

  it("each item has cursor field", async () => {
    const res = (await matchMockRequest(
      "GET",
      `${API_PREFIX}/groups/grp_demo/activity?limit=3`,
      null,
      { "x-user-id": "owner_demo" },
    )) as any;
    for (const item of res.data.items) {
      expect(typeof item.cursor).toBe("string");
      expect(item.cursor).toContain("|");
    }
  });
});

