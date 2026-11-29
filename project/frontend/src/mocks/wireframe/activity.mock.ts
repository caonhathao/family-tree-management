import { API_PREFIX } from "@/lib/api/api-client.lib";
import { registerMock } from "./registry";
import { mockDb } from "./db";
import type { MockRequestCtx } from "./registry";
import { HttpStatus } from "@/types/api.types";
import type { StatusCode } from "@/types/api.types";

function ok(data: unknown, code: StatusCode = HttpStatus.OK) {
  return { success: true, code, message: "OK", data };
}

function parseCursor(
  cursor: string | null,
): { createdAt: string; id: string } | null {
  if (!cursor) return null;
  const idx = cursor.indexOf("|");
  if (idx < 0) return null;
  return { createdAt: cursor.slice(0, idx), id: cursor.slice(idx + 1) };
}

export function registerActivityMocks(): void {
  registerMock(
    "GET",
    `${API_PREFIX}/groups/:groupId/activity`,
    (ctx: MockRequestCtx) => {
      const groupId = ctx.params.groupId;
      const actionFilter = ctx.query.get("action");
      const actionTypeFilter = ctx.query.get("actionType");
      const targetFilter = ctx.query.get("target");
      const targetTypeFilter = ctx.query.get("targetType");
      const from = ctx.query.get("from");
      const to = ctx.query.get("to");
      const limitRaw = ctx.query.get("limit");
      const limit =
        limitRaw && Number.isFinite(Number(limitRaw)) && Number(limitRaw) > 0
          ? Math.floor(Number(limitRaw))
          : 20;

      let items = mockDb.activities.filter((a) => a.groupId === groupId);

      if (actionFilter) {
        items = items.filter((a) => a.action === actionFilter);
      }
      if (actionTypeFilter) {
        items = items.filter((a) => a.actionType === actionTypeFilter);
      }
      if (targetFilter) {
        items = items.filter(
          (a) => a.target === targetFilter || a.targetType === targetFilter,
        );
      }
      if (targetTypeFilter) {
        items = items.filter(
          (a) =>
            a.targetType === targetTypeFilter || a.target === targetTypeFilter,
        );
      }
      if (from) {
        items = items.filter((a) => a.createdAt >= from);
      }
      if (to) {
        items = items.filter((a) => a.createdAt <= to);
      }

      // newest first
      items = [...items].sort((a, b) => {
        if (a.createdAt !== b.createdAt)
          return b.createdAt.localeCompare(a.createdAt);
        return b.id.localeCompare(a.id);
      });

      const cursor = parseCursor(ctx.query.get("cursor"));
      if (cursor) {
        items = items.filter((a) => {
          if (a.createdAt < cursor.createdAt) return true;
          if (a.createdAt === cursor.createdAt && a.id < cursor.id) return true;
          return false;
        });
      }

      const page = items.slice(0, limit);
      const hasMore = items.length > limit;
      const nextCursor =
        hasMore && page.length > 0 ? page[page.length - 1].cursor : null;

      return ok({ items: page, nextCursor });
    },
  );

  // alias: GET /api/group/:groupId/activity
  registerMock(
    "GET",
    `${API_PREFIX}/group/:groupId/activity`,
    (ctx: MockRequestCtx) => {
      // delegate by rewriting params is not possible; replicate quickly
      const groupId = ctx.params.groupId;
      const actionFilter = ctx.query.get("action");
      const actionTypeFilter = ctx.query.get("actionType");
      const targetFilter = ctx.query.get("target");
      const targetTypeFilter = ctx.query.get("targetType");
      const from = ctx.query.get("from");
      const to = ctx.query.get("to");
      const limitRaw = ctx.query.get("limit");
      const limit =
        limitRaw && Number.isFinite(Number(limitRaw)) && Number(limitRaw) > 0
          ? Math.floor(Number(limitRaw))
          : 20;

      let items = mockDb.activities.filter((a) => a.groupId === groupId);
      if (actionFilter) items = items.filter((a) => a.action === actionFilter);
      if (actionTypeFilter)
        items = items.filter((a) => a.actionType === actionTypeFilter);
      if (targetFilter)
        items = items.filter(
          (a) => a.target === targetFilter || a.targetType === targetFilter,
        );
      if (targetTypeFilter)
        items = items.filter(
          (a) =>
            a.targetType === targetTypeFilter || a.target === targetTypeFilter,
        );
      if (from) items = items.filter((a) => a.createdAt >= from);
      if (to) items = items.filter((a) => a.createdAt <= to);
      items = [...items].sort((a, b) => {
        if (a.createdAt !== b.createdAt)
          return b.createdAt.localeCompare(a.createdAt);
        return b.id.localeCompare(a.id);
      });
      const cursor = parseCursor(ctx.query.get("cursor"));
      if (cursor) {
        items = items.filter((a) => {
          if (a.createdAt < cursor.createdAt) return true;
          if (a.createdAt === cursor.createdAt && a.id < cursor.id) return true;
          return false;
        });
      }
      const page = items.slice(0, limit);
      const hasMore = items.length > limit;
      const nextCursor =
        hasMore && page.length > 0 ? page[page.length - 1].cursor : null;
      return ok({ items: page, nextCursor });
    },
  );

  // alias: GET /api/family/:groupId/activity (backend style)
  registerMock(
    "GET",
    `${API_PREFIX}/family/:groupId/activity`,
    (ctx: MockRequestCtx) => {
      const groupId = ctx.params.groupId;
      const actionFilter = ctx.query.get("action");
      const actionTypeFilter = ctx.query.get("actionType");
      const targetFilter = ctx.query.get("target");
      const targetTypeFilter = ctx.query.get("targetType");
      const from = ctx.query.get("from");
      const to = ctx.query.get("to");
      const limitRaw = ctx.query.get("limit");
      const limit =
        limitRaw && Number.isFinite(Number(limitRaw)) && Number(limitRaw) > 0
          ? Math.floor(Number(limitRaw))
          : 20;

      let items = mockDb.activities.filter((a) => a.groupId === groupId);
      if (actionFilter) items = items.filter((a) => a.action === actionFilter);
      if (actionTypeFilter)
        items = items.filter((a) => a.actionType === actionTypeFilter);
      if (targetFilter)
        items = items.filter(
          (a) => a.target === targetFilter || a.targetType === targetFilter,
        );
      if (targetTypeFilter)
        items = items.filter(
          (a) =>
            a.targetType === targetTypeFilter || a.target === targetTypeFilter,
        );
      if (from) items = items.filter((a) => a.createdAt >= from);
      if (to) items = items.filter((a) => a.createdAt <= to);
      items = [...items].sort((a, b) => {
        if (a.createdAt !== b.createdAt)
          return b.createdAt.localeCompare(a.createdAt);
        return b.id.localeCompare(a.id);
      });
      const cursor = parseCursor(ctx.query.get("cursor"));
      if (cursor) {
        items = items.filter((a) => {
          if (a.createdAt < cursor.createdAt) return true;
          if (a.createdAt === cursor.createdAt && a.id < cursor.id) return true;
          return false;
        });
      }
      const page = items.slice(0, limit);
      const hasMore = items.length > limit;
      const nextCursor =
        hasMore && page.length > 0 ? page[page.length - 1].cursor : null;
      return ok({ items: page, nextCursor });
    },
  );
}

// alias for index registration naming
export function registerActivitiesMocks(): void {
  registerActivityMocks();
}

