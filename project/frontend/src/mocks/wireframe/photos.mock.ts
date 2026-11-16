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

export function registerPhotoMocks(): void {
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
    const photos = mockDb.photos.filter((p) => p.albumId === id);
    const videos = mockDb.videos.filter((v) => v.albumId === id);
    return ok({ ...album, photos, videos });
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
      photoIds: [] as string[],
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
    // keep photos, unlink
    for (const p of mockDb.photos) {
      if (p.albumId === id) p.albumId = undefined;
    }
    return ok(null);
  });

  // POST /api/photos/upload
  registerMock("POST", `${API_PREFIX}/photos/upload`, (ctx: MockRequestCtx) => {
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
    const url = body.url ?? body.imageUrl ?? `https://photos.mock/${id}.png`;
    const photo = {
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
    mockDb.photos.push(photo);
    if (body.albumId) {
      const album = mockDb.albums.find((a) => a.id === body.albumId);
      if (album && !album.photoIds.includes(id)) album.photoIds.push(id);
    }
    return ok(photo);
  });

  // PATCH /api/photos/:id (hide/unhide)
  registerMock("PATCH", `${API_PREFIX}/photos/:id`, (ctx: MockRequestCtx) => {
    const id = ctx.params.id;
    const photo = mockDb.photos.find((p) => p.id === id);
    if (!photo) return fail(404, "Ảnh không tồn tại");
    const body = (ctx.body ?? {}) as {
      hidden?: boolean;
      hiddenById?: string | null;
    };
    if (typeof body.hidden === "boolean") {
      photo.hidden = body.hidden;
    } else if (body.hiddenById !== undefined) {
      photo.hidden = !!body.hiddenById;
    } else {
      photo.hidden = !photo.hidden;
    }
    return ok(photo);
  });

  // DELETE /api/photos/:id (soft)
  registerMock("DELETE", `${API_PREFIX}/photos/:id`, (ctx: MockRequestCtx) => {
    const id = ctx.params.id;
    const photo = mockDb.photos.find((p) => p.id === id);
    if (!photo) return fail(404, "Ảnh không tồn tại");
    const caller = resolveUserId(ctx);
    photo.deletedBy = caller ?? photo.deletedBy;
    photo.deletedAt = new Date().toISOString();
    return ok(photo);
  });

  // POST /api/photos/:id/restore (only the deleter may restore)
  registerMock(
    "POST",
    `${API_PREFIX}/photos/:id/restore`,
    (ctx: MockRequestCtx) => {
      const id = ctx.params.id;
      const photo = mockDb.photos.find((p) => p.id === id);
      if (!photo) return fail(404, "Ảnh không tồn tại");
      const caller = resolveUserId(ctx);
      // Only the deleter may restore (group owner cannot restore others' deletions).
      if (photo.deletedBy && caller !== photo.deletedBy) {
        return fail(HttpStatus.FORBIDDEN, "Không có quyền khôi phục ảnh này");
      }
      if (
        !photo.deletedBy &&
        photo.deletedAt &&
        caller &&
        photo.ownerId &&
        caller !== photo.ownerId
      ) {
        return fail(HttpStatus.FORBIDDEN, "Không có quyền khôi phục ảnh này");
      }
      delete photo.deletedBy;
      delete photo.deletedAt;
      return ok(photo);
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

  // DELETE /api/photos/:id/permanent
  registerMock(
    "DELETE",
    `${API_PREFIX}/photos/:id/permanent`,
    (ctx: MockRequestCtx) => {
      const id = ctx.params.id;
      const idx = mockDb.photos.findIndex((p) => p.id === id);
      if (idx < 0) return fail(404, "Ảnh không tồn tại");
      const photo = mockDb.photos[idx];
      const caller = resolveUserId(ctx);
      const allowed =
        isGroupOwner(caller, photo.groupId) ||
        caller === photo.deletedBy ||
        caller === photo.ownerId;
      if (!allowed) {
        return fail(
          HttpStatus.FORBIDDEN,
          "Không có quyền xoá vĩnh viễn ảnh này",
        );
      }
      mockDb.photos.splice(idx, 1);
      for (const a of mockDb.albums) {
        a.photoIds = a.photoIds.filter((pid) => pid !== id);
      }
      return ok(null);
    },
  );

  // PATCH /api/photos/:id/assign (memberId)
  registerMock(
    "PATCH",
    `${API_PREFIX}/photos/:id/assign`,
    (ctx: MockRequestCtx) => {
      const id = ctx.params.id;
      const photo = mockDb.photos.find((p) => p.id === id);
      if (!photo) return fail(404, "Ảnh không tồn tại");
      const body = (ctx.body ?? {}) as { memberId?: string };
      const memberId = body.memberId ?? ctx.query.get("memberId") ?? undefined;
      if (!memberId) return fail(400, "Thiếu memberId");
      photo.pinnedMemberId = memberId;
      const groupId = photo.groupId;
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
        if (member) (member as any).photoId = photo.id;
      }
      return ok({ photoId: photo.id, memberId: targetMemberId });
    },
  );

  // Trash list
  registerMock("GET", `${API_PREFIX}/groups/:groupId/trash`, (ctx) => {
    const groupId = ctx.params.groupId;
    const deleter = ctx.query.get("deleter") ?? "all";
    const caller = resolveUserId(ctx);
    let items = mockDb.photos.filter(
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
    let items = mockDb.photos.filter(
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
    let items = mockDb.photos.filter(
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

  // alias: GET /api/photos/trash
  registerMock("GET", `${API_PREFIX}/photos/trash`, (ctx) => {
    const groupId = resolveGroupId(ctx);
    const deleter = ctx.query.get("deleter") ?? "all";
    const caller = resolveUserId(ctx);
    let items = mockDb.photos.filter(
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

  // DELETE /api/trash/:photoId (permanent) — owner or deleter
  registerMock("DELETE", `${API_PREFIX}/trash/:photoId`, (ctx) => {
    const id = ctx.params.photoId;
    const idx = mockDb.photos.findIndex((p) => p.id === id);
    if (idx < 0) return fail(404, "Ảnh không tồn tại");
    const photo = mockDb.photos[idx];
    const caller = resolveUserId(ctx);
    const allowed =
      isGroupOwner(caller, photo.groupId) ||
      caller === photo.deletedBy ||
      caller === photo.ownerId;
    if (!allowed) {
      return fail(HttpStatus.FORBIDDEN, "Không có quyền xoá vĩnh viễn ảnh này");
    }
    mockDb.photos.splice(idx, 1);
    for (const a of mockDb.albums) {
      a.photoIds = a.photoIds.filter((pid) => pid !== id);
    }
    return ok(null);
  });
}

// alias for index registration naming
export function registerPhotosMocks(): void {
  registerPhotoMocks();
}
