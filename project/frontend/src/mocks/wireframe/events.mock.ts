/* eslint-disable @typescript-eslint/no-explicit-any */
import { API_PREFIX } from "@/lib/api/api-client.lib";
import { registerMock } from "./registry";
import { mockDb, nextId, mockUserIdFromToken } from "./db";
import type { MockRequestCtx } from "./registry";
import type { MockEvent, MockEventInstance, MockEventRecurrence } from "./db";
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

function statusFor(start: string, end: string): MockEventInstance["status"] {
  const now = Date.now();
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (now < s) return "SCHEDULED";
  if (now < e) return "ONGOING";
  return "COMPLETED";
}

function makeRecurrence(raw: any, eventId: string): MockEventRecurrence {
  const now = new Date().toISOString();
  return {
    id: nextId("rec"),
    eventId,
    freq: raw?.freq ?? "DAILY",
    interval: raw?.interval ? Number(raw.interval) : 1,
    endsAt: raw?.endsAt ? new Date(raw.endsAt).toISOString() : null,
    count: raw?.count ? Number(raw.count) : null,
    createdAt: now,
    updatedAt: now,
  };
}

function advanceDate(date: Date, freq: string, interval: number): Date {
  const d = new Date(date.getTime());
  if (freq === "DAILY") d.setDate(d.getDate() + interval);
  else if (freq === "WEEKLY") d.setDate(d.getDate() + 7 * interval);
  else if (freq === "MONTHLY") d.setMonth(d.getMonth() + interval);
  return d;
}

function buildInstances(
  eventId: string,
  startTime: string,
  endTime: string,
  recurrence: MockEventRecurrence | null,
): MockEventInstance[] {
  const nowIso = new Date().toISOString();
  const rows: MockEventInstance[] = [
    {
      id: nextId("inst"),
      eventId,
      startTime,
      endTime,
      status: statusFor(startTime, endTime),
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  if (recurrence) {
    const maxOccurrences = recurrence.count
      ? Math.min(recurrence.count - 1, 5)
      : 5;
    let curStart = new Date(startTime);
    let curEnd = new Date(endTime);
    const endsAt = recurrence.endsAt ? new Date(recurrence.endsAt) : null;
    for (let i = 0; i < maxOccurrences; i += 1) {
      curStart = advanceDate(curStart, recurrence.freq, recurrence.interval);
      curEnd = advanceDate(curEnd, recurrence.freq, recurrence.interval);
      if (endsAt && curStart.getTime() > endsAt.getTime()) break;
      rows.push({
        id: nextId("inst"),
        eventId,
        startTime: curStart.toISOString(),
        endTime: curEnd.toISOString(),
        status: "SCHEDULED",
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    }
  }

  return rows;
}

function groupName(groupId: string): string {
  const g = mockDb.groups.find((x) => x.id === groupId);
  return g?.name ?? "Nhóm gia đình";
}

export function registerEventMocks(): void {
  // GET /api/events
  registerMock("GET", `${API_PREFIX}/events`, (ctx: MockRequestCtx) => {
    const groupId = resolveGroupId(ctx);
    const from = ctx.query.get("from");
    const to = ctx.query.get("to");
    const limitRaw = ctx.query.get("limit");
    const limit =
      limitRaw && Number.isFinite(Number(limitRaw)) && Number(limitRaw) > 0
        ? Math.floor(Number(limitRaw))
        : 0;

    let events = mockDb.events.filter((e) => !groupId || e.groupId === groupId);

    if (from || to) {
      const mapped = events
        .map((e) => {
          const instances = e.instances.filter((inst) => {
            if (from && inst.startTime < from) return false;
            if (to && inst.startTime > to) return false;
            return true;
          });
          if (instances.length === 0) return null;
          return { ...e, instances };
        })
        .filter(Boolean) as any[];
      events = mapped;
    }

    events = [...events].sort((a: any, b: any) =>
      String(a.startTime).localeCompare(String(b.startTime)),
    );

    if (limit > 0) {
      const page = ctx.query.get("page");
      const pageNum =
        page && Number.isFinite(Number(page)) && Number(page) > 0
          ? Math.floor(Number(page))
          : 1;
      const start = (pageNum - 1) * limit;
      events = events.slice(start, start + limit);
    }

    return ok(events);
  });

  // GET /api/events/:id
  registerMock("GET", `${API_PREFIX}/events/:id`, (ctx: MockRequestCtx) => {
    const id = ctx.params.id;
    const event = mockDb.events.find((e) => e.id === id);
    if (!event) return fail(HttpStatus.NOT_FOUND, "Sự kiện không tồn tại");
    return ok(event);
  });

  // GET /api/events/:id/instances
  registerMock(
    "GET",
    `${API_PREFIX}/events/:id/instances`,
    (ctx: MockRequestCtx) => {
      const id = ctx.params.id;
      const event = mockDb.events.find((e) => e.id === id);
      if (!event) return fail(HttpStatus.NOT_FOUND, "Sự kiện không tồn tại");
      const from = ctx.query.get("from");
      const to = ctx.query.get("to");
      let instances = event.instances;
      if (from || to) {
        instances = instances.filter((inst) => {
          if (from && inst.startTime < from) return false;
          if (to && inst.startTime > to) return false;
          return true;
        });
      }
      return ok(instances);
    },
  );

  // POST /api/events
  registerMock("POST", `${API_PREFIX}/events`, (ctx: MockRequestCtx) => {
    const body = (ctx.body ?? {}) as any;
    const groupId = body.groupId ?? resolveGroupId(ctx);
    if (!groupId) return fail(HttpStatus.BAD_REQUEST, "Thiếu groupId");
    const title = body.title;
    if (!title) return fail(HttpStatus.BAD_REQUEST, "Thiếu tiêu đề");

    const caller = resolveUserId(ctx);
    const now = new Date().toISOString();
    const startTime = body.startTime ?? body.startAt ?? now;
    const endTime =
      body.endTime ??
      body.endAt ??
      new Date(Date.now() + 3600000).toISOString();
    const isRecurring = body.isRecurring === true;
    const id = nextId("evt");
    const recurrence =
      isRecurring && body.recurrence
        ? makeRecurrence(body.recurrence, id)
        : null;
    const instances = buildInstances(id, startTime, endTime, recurrence);

    const event: MockEvent = {
      id,
      groupId,
      title,
      description: body.description ?? null,
      location: body.location ?? null,
      startAt: startTime,
      endAt: endTime,
      allDay: body.allDay === true,
      familyMemberId: body.familyMemberId ?? null,
      createdBy: caller ?? "",
      createdAt: now,
      type: body.type ?? "OTHER",
      startTime,
      endTime,
      isRecurring,
      createBy: caller ?? "",
      updatedAt: now,
      recurrence,
      instances,
      group: { id: groupId, name: groupName(groupId) },
    };
    mockDb.events.push(event);
    return ok(event);
  });

  // PATCH /api/events/:id
  registerMock("PATCH", `${API_PREFIX}/events/:id`, (ctx: MockRequestCtx) => {
    const id = ctx.params.id;
    const event = mockDb.events.find((e) => e.id === id);
    if (!event) return fail(HttpStatus.NOT_FOUND, "Sự kiện không tồn tại");

    const body = (ctx.body ?? {}) as any;
    if (body.title !== undefined) event.title = body.title;
    if (body.description !== undefined) event.description = body.description;
    if (body.type !== undefined) event.type = body.type;
    if (body.location !== undefined) event.location = body.location;
    if (body.allDay !== undefined) event.allDay = body.allDay === true;
    if (body.familyMemberId !== undefined)
      event.familyMemberId = body.familyMemberId;

    const newStart = body.startTime ?? body.startAt;
    const newEnd = body.endTime ?? body.endAt;
    const timesChanged = newStart !== undefined || newEnd !== undefined;
    if (newStart !== undefined) {
      event.startAt = newStart;
      event.startTime = newStart;
    }
    if (newEnd !== undefined) {
      event.endAt = newEnd;
      event.endTime = newEnd;
    }

    if (body.isRecurring !== undefined) {
      event.isRecurring = body.isRecurring === true;
    }
    if (body.recurrence !== undefined) {
      event.recurrence = body.recurrence
        ? makeRecurrence(body.recurrence, event.id)
        : null;
      if (!body.recurrence) event.isRecurring = false;
    }

    const recurringChanged =
      body.isRecurring !== undefined || body.recurrence !== undefined;
    if (timesChanged || recurringChanged) {
      const recurrence = event.isRecurring ? event.recurrence : null;
      event.instances = buildInstances(
        event.id,
        event.startTime,
        event.endTime,
        recurrence,
      );
    }

    event.updatedAt = new Date().toISOString();
    event.createBy = event.createBy || event.createdBy;
    event.createdBy = event.createdBy || event.createBy;

    return ok(event);
  });

  // PATCH /api/events/:id/instances/:instanceId
  registerMock(
    "PATCH",
    `${API_PREFIX}/events/:id/instances/:instanceId`,
    (ctx: MockRequestCtx) => {
      const id = ctx.params.id;
      const instanceId = ctx.params.instanceId;
      const event = mockDb.events.find((e) => e.id === id);
      if (!event) return fail(HttpStatus.NOT_FOUND, "Sự kiện không tồn tại");
      const instance = event.instances.find((i) => i.id === instanceId);
      if (!instance)
        return fail(HttpStatus.NOT_FOUND, "Lần diễn ra không tồn tại");

      const body = (ctx.body ?? {}) as any;
      if (body.status) instance.status = body.status;
      else instance.status = "CANCELLED";

      instance.updatedAt = new Date().toISOString();

      return ok(instance);
    },
  );

  // DELETE /api/events/:id
  registerMock("DELETE", `${API_PREFIX}/events/:id`, (ctx: MockRequestCtx) => {
    const id = ctx.params.id;
    const idx = mockDb.events.findIndex((e) => e.id === id);
    if (idx < 0) return fail(HttpStatus.NOT_FOUND, "Sự kiện không tồn tại");
    mockDb.events.splice(idx, 1);
    return ok(null);
  });
}

// alias for index registration naming
export function registerEventsMocks(): void {
  registerEventMocks();
}

