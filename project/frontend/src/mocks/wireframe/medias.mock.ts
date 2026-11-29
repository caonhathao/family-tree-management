/* eslint-disable @typescript-eslint/no-explicit-any */
import { API_PREFIX } from "@/lib/api/api-client.lib";
import { registerMock } from "./registry";
import { mockDb, nextId, mockUserIdFromToken } from "./db";
import type { MockRequestCtx } from "./registry";
import { HttpStatus } from "@/types/api.types";
import type { StatusCode } from "@/types/api.types";

function resolveUserId(ctx: MockRequestCtx): string | null {
  const headers = ctx.headers ?? {};
  const direct =
    headers["x-user-id"] ?? headers["X-User-Id"] ?? headers["x-userid"];
  if (direct) return direct;

  const auth =
    headers.Authorization ?? headers.authorization ?? headers["x-access-token"];
  const fromAuth = mockUserIdFromToken(auth ?? null);
  if (fromAuth) return fromAuth;

  const queryToken =
    ctx.query.get("__mockToken") ??
    ctx.query.get("token") ??
    ctx.query.get("userId");
  const fromQuery = mockUserIdFromToken(
    queryToken
      ? queryToken.startsWith("mock.")
        ? queryToken
        : `mock.${queryToken}`
      : null,
  );
  if (fromQuery) return fromQuery;

  const body = (ctx.body ?? {}) as { userId?: string };
  if (body.userId) {
    const fromBody = mockUserIdFromToken(
      body.userId.startsWith("mock.") ? body.userId : `mock.${body.userId}`,
    );
    if (fromBody) return fromBody;
    if (mockDb.users.some((u) => u.id === body.userId)) return body.userId;
  }

  return null;
}

function resolveGroupId(ctx: MockRequestCtx): string | null {
  const q = ctx.query.get("groupId");
  if (q) return q;
  const body = (ctx.body ?? {}) as { groupId?: string };
  if (body.groupId) return body.groupId;
  const uid = resolveUserId(ctx);
  const user = uid ? mockDb.users.find((u) => u.id === uid) : null;
  return user?.groupId ?? null;
}

function ok(data: unknown, code: StatusCode = HttpStatus.OK) {
  return { success: true, code, message: "OK", data };
}

function fail(code: StatusCode, message: string, data: unknown = null) {
  return { success: false, code, message, data };
}

export function registerMediaMocks(): void {
  // GET /api/albums
  registerMock("GET", `${API_PREFIX}/albums`, (ctx: MockRequestCtx) => {
    const groupId = resolveGroupId(ctx);
    const albums = groupId
      ? mockDb.albums.filter((a) => a.groupId === groupId)
      : mockDb.albums;
    return ok(albums);
  });

  // GET /api/albums/:id
  registerMock("GET", `${API_PREFIX}/albums/:id`, (ctx: MockRequestCtx) => {
    const id = ctx.params.id;
    const album = mockDb.albums.find((a) => a.id === id);
    if (!album) return fail(404, "Album không tồn tại");
    const media = mockDb.media.filter((p) => p.albumId === id);
    const videos = mockDb.videos.filter((v) => v.albumId === id);
    return ok({ ...album, media, videos });
  });

  // POST /api/albums
  registerMock("POST", `${API_PREFIX}/albums`, (ctx: MockRequestCtx) => {
    const body = (ctx.body ?? {}) as {
      groupId?: string;
      name?: string;
      title?: string;
      description?: string;
    };
    const groupId = body.groupId ?? resolveGroupId(ctx);
    if (!groupId) return fail(400, "Thiếu groupId");
    const caller = resolveUserId(ctx);
    const name = body.name ?? body.title ?? "";
    const album = {
      id: nextId("alb"),
      groupId,
      name,
      title: body.title ?? name,
      description: body.description,
      createdBy: caller ?? "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      mediaIds: [] as string[],
      videos: [] as string[],
    };
    mockDb.albums.push(album);
    return ok(album);
  });

  // DELETE /api/albums/:id
  registerMock("DELETE", `${API_PREFIX}/albums/:id`, (ctx: MockRequestCtx) => {
    const id = ctx.params.id;
    const idx = mockDb.albums.findIndex((a) => a.id === id);
    if (idx < 0) return fail(404, "Album không tồn tại");
    mockDb.albums.splice(idx, 1);
    // keep media, unlink
    for (const p of mockDb.media) {
      if (p.albumId === id) p.albumId = undefined;
    }
    return ok(null);
  });

  // POST /api/media/upload
  registerMock("POST", `${API_PREFIX}/media/upload`, (ctx: MockRequestCtx) => {
    const body = (ctx.body ?? {}) as {
      groupId?: string;
      albumId?: string;
      url?: string;
      imageUrl?: string;
      takenAt?: string;
      locationName?: string;
      description?: string;
    };
    const groupId = body.groupId ?? resolveGroupId(ctx);
    if (!groupId) return fail(400, "Thiếu groupId");
    const caller = resolveUserId(ctx);
    const id = nextId("ph");
    const url = body.url ?? body.imageUrl ?? `https://media.mock/${id}.png`;
    const media = {
      id,
      groupId,
      albumId: body.albumId,
      url,
      imageUrl: body.imageUrl ?? url,
      hidden: false,
      ownerId: caller ?? "",
      pinnedMemberId: null as string | null,
      takenAt: body.takenAt ?? new Date().toISOString(),
      locationName: body.locationName ?? null,
      description: body.description ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockDb.media.push(media);
    if (body.albumId) {
      const album = mockDb.albums.find((a) => a.id === body.albumId);
      if (album && !album.mediaIds.includes(id)) album.mediaIds.push(id);
    }
    return ok(media);
  });

  // PATCH /api/media/:id (hide/unhide)
  registerMock("PATCH", `${API_PREFIX}/media/:id`, (ctx: MockRequestCtx) => {
    const id = ctx.params.id;
    const media = mockDb.media.find((p) => p.id === id);
    if (!media) return fail(404, "Ảnh không tồn tại");
    const body = (ctx.body ?? {}) as {
      hidden?: boolean;
      hiddenById?: string | null;
    };
    if (typeof body.hidden === "boolean") {
      media.hidden = body.hidden;
    } else if (body.hiddenById !== undefined) {
      media.hidden = !!body.hiddenById;
    } else {
      media.hidden = !media.hidden;
    }
    return ok(media);
  });

  // DELETE /api/media/:id (soft)
  registerMock("DELETE", `${API_PREFIX}/media/:id`, (ctx: MockRequestCtx) => {
    const id = ctx.params.id;
    const media = mockDb.media.find((p) => p.id === id);
    if (!media) return fail(404, "Ảnh không tồn tại");
    const caller = resolveUserId(ctx);
    media.deletedBy = caller ?? media.deletedBy;
    media.deletedAt = new Date().toISOString();
    return ok(media);
  });

  // POST /api/media/:id/restore (only the deleter may restore)
  registerMock(
    "POST",
    `${API_PREFIX}/media/:id/restore`,
    (ctx: MockRequestCtx) => {
      const id = ctx.params.id;
      const media = mockDb.media.find((p) => p.id === id);
      if (!media) return fail(404, "Ảnh không tồn tại");
      const caller = resolveUserId(ctx);
      // Only the deleter may restore (group owner cannot restore others' deletions).
      if (media.deletedBy && caller !== media.deletedBy) {
        return fail(HttpStatus.FORBIDDEN, "Không có quyền khôi phục ảnh này");
      }
      if (
        !media.deletedBy &&
        media.deletedAt &&
        caller &&
        media.ownerId &&
        caller !== media.ownerId
      ) {
        return fail(HttpStatus.FORBIDDEN, "Không có quyền khôi phục ảnh này");
      }
      delete media.deletedBy;
      delete media.deletedAt;
      return ok(media);
    },
  );

  function isGroupOwner(caller: string | null, groupId: string): boolean {
    if (!caller) return false;
    const group = mockDb.groups.find((g) => g.id === groupId);
    if (group && group.ownerId === caller) return true;
    if (group && group.members && group.members[caller] === "OWNER")
      return true;
    const gm = mockDb.groupMembers.find(
      (m) => m.groupId === groupId && m.userId === caller,
    );
    if (gm && gm.role === "OWNER") return true;
    return false;
  }

  // DELETE /api/media/:id/permanent
  registerMock(
    "DELETE",
    `${API_PREFIX}/media/:id/permanent`,
    (ctx: MockRequestCtx) => {
      const id = ctx.params.id;
      const idx = mockDb.media.findIndex((p) => p.id === id);
      if (idx < 0) return fail(404, "Ảnh không tồn tại");
      const media = mockDb.media[idx];
      const caller = resolveUserId(ctx);
      const allowed =
        isGroupOwner(caller, media.groupId) ||
        caller === media.deletedBy ||
        caller === media.ownerId;
      if (!allowed) {
        return fail(
          HttpStatus.FORBIDDEN,
          "Không có quyền xoá vĩnh viễn ảnh này",
        );
      }
      mockDb.media.splice(idx, 1);
      for (const a of mockDb.albums) {
        a.mediaIds = a.mediaIds.filter((pid) => pid !== id);
      }
      return ok(null);
    },
  );

  // PATCH /api/media/:id/assign (memberId)
  registerMock(
    "PATCH",
    `${API_PREFIX}/media/:id/assign`,
    (ctx: MockRequestCtx) => {
      const id = ctx.params.id;
      const media = mockDb.media.find((p) => p.id === id);
      if (!media) return fail(404, "Ảnh không tồn tại");
      const body = (ctx.body ?? {}) as { memberId?: string };
      const memberId = body.memberId ?? ctx.query.get("memberId") ?? undefined;
      if (!memberId) return fail(400, "Thiếu memberId");
      media.pinnedMemberId = memberId;
      const groupId = media.groupId;
      const tree = mockDb.families[groupId];
      let targetMemberId = memberId;
      if (tree) {
        let member = tree.members.find((m: any) => m.id === targetMemberId);
        if (!member) {
          const gm = mockDb.groupMembers.find(
            (g) =>
              g.groupId === groupId &&
              (g.membershipId === memberId || g.userId === memberId),
          );
          if (gm?.linkedMemberId) targetMemberId = gm.linkedMemberId;
          member = tree.members.find((m: any) => m.id === targetMemberId);
        }
        if (member) (member as any).mediaId = media.id;
      }
      return ok({ mediaId: media.id, memberId: targetMemberId });
    },
  );

  // Trash list
  registerMock("GET", `${API_PREFIX}/groups/:groupId/trash`, (ctx) => {
    const groupId = ctx.params.groupId;
    const deleter = ctx.query.get("deleter") ?? "all";
    const caller = resolveUserId(ctx);
    let items = mockDb.media.filter(
      (p) => p.groupId === groupId && !!p.deletedAt,
    );
    if (deleter === "me" && caller) {
      items = items.filter((p) => p.deletedBy === caller);
    }
    const enriched = items.map((p) => ({
      ...p,
      deleterName:
        mockDb.users.find((u) => u.id === p.deletedBy)?.fullName ?? null,
    })) as any;
    const arr: any = enriched;
    arr.items = enriched;
    arr.nextCursor = null;
    return ok(arr);
  });

  registerMock("GET", `${API_PREFIX}/trash`, (ctx) => {
    const groupId = resolveGroupId(ctx);
    const deleter = ctx.query.get("deleter") ?? "all";
    const caller = resolveUserId(ctx);
    let items = mockDb.media.filter(
      (p) => (!groupId || p.groupId === groupId) && !!p.deletedAt,
    );
    if (deleter === "me" && caller) {
      items = items.filter((p) => p.deletedBy === caller);
    }
    const enriched = items.map((p) => ({
      ...p,
      deleterName:
        mockDb.users.find((u) => u.id === p.deletedBy)?.fullName ?? null,
    })) as any;
    const arr: any = enriched;
    arr.items = enriched;
    arr.nextCursor = null;
    return ok(arr);
  });

  // alias: GET /api/group/:groupId/trash
  registerMock("GET", `${API_PREFIX}/group/:groupId/trash`, (ctx) => {
    const groupId = ctx.params.groupId;
    const deleter = ctx.query.get("deleter") ?? "all";
    const caller = resolveUserId(ctx);
    let items = mockDb.media.filter(
      (p) => p.groupId === groupId && !!p.deletedAt,
    );
    if (deleter === "me" && caller) {
      items = items.filter((p) => p.deletedBy === caller);
    }
    const enriched = items.map((p) => ({
      ...p,
      deleterName:
        mockDb.users.find((u) => u.id === p.deletedBy)?.fullName ?? null,
    })) as any;
    const arr: any = enriched;
    arr.items = enriched;
    arr.nextCursor = null;
    return ok(arr);
  });

  // alias: GET /api/media/trash
  registerMock("GET", `${API_PREFIX}/media/trash`, (ctx) => {
    const groupId = resolveGroupId(ctx);
    const deleter = ctx.query.get("deleter") ?? "all";
    const caller = resolveUserId(ctx);
    let items = mockDb.media.filter(
      (p) => (!groupId || p.groupId === groupId) && !!p.deletedAt,
    );
    if (deleter === "me" && caller) {
      items = items.filter((p) => p.deletedBy === caller);
    }
    const enriched = items.map((p) => ({
      ...p,
      deleterName:
        mockDb.users.find((u) => u.id === p.deletedBy)?.fullName ?? null,
    })) as any;
    const arr: any = enriched;
    arr.items = enriched;
    arr.nextCursor = null;
    return ok(arr);
  });

  // DELETE /api/trash/:mediaId (permanent) — owner or deleter
  registerMock("DELETE", `${API_PREFIX}/trash/:mediaId`, (ctx) => {
    const id = ctx.params.mediaId;
    const idx = mockDb.media.findIndex((p) => p.id === id);
    if (idx < 0) return fail(404, "Ảnh không tồn tại");
    const media = mockDb.media[idx];
    const caller = resolveUserId(ctx);
    const allowed =
      isGroupOwner(caller, media.groupId) ||
      caller === media.deletedBy ||
      caller === media.ownerId;
    if (!allowed) {
      return fail(HttpStatus.FORBIDDEN, "Không có quyền xoá vĩnh viễn ảnh này");
    }
    mockDb.media.splice(idx, 1);
    for (const a of mockDb.albums) {
      a.mediaIds = a.mediaIds.filter((pid) => pid !== id);
    }
    return ok(null);
  });
}


