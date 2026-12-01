"use server";

import { apiClient } from "@/lib/api/api-client.lib";
import { apiRequest } from "@/lib/api/http.client";
import { ResponseFactory } from "@/lib/res/response.factory";
import type {
  IActivityListResponse,
  IListActivityParams,
} from "./activity.dto";

export async function listActivityAction(
  groupId: string,
  params: IListActivityParams = {},
): Promise<IActivityListResponse> {
  try {
    const limit = params.limit ?? 10;
    const query: Record<string, string | number | undefined> = {
      limit,
    };
    if (params.cursor) query.cursor = String(params.cursor);
    if (params.action) query.action = params.action;
    if (params.actionType) query.actionType = params.actionType;
    if (params.target) query.target = params.target;
    if (params.targetType) query.targetType = params.targetType;
    if (params.from) query.from = params.from;
    if (params.to) query.to = params.to;

    const res = await apiRequest<IActivityListResponse>(
      apiClient.activity.list.url(groupId),
      {
        method: apiClient.activity.list.method,
        query,
      },
    );
    if (res && "data" in res && res.data != undefined) {
      const data = res.data as unknown;
      const items = Array.isArray(data)
        ? data
        : Array.isArray((data as { list?: unknown[] })?.list)
          ? (data as { list: unknown[] }).list
          : Array.isArray((data as { items?: unknown[] })?.items)
            ? (data as { items: unknown[] }).items
            : [];
      const meta = (
        res as { meta?: { pagination?: { hasNextPage?: boolean } } }
      ).meta;
      const nextCursor =
        (data as { nextCursor?: string | null })?.nextCursor ??
        (meta?.pagination?.hasNextPage ? String((params.page ?? 1) + 1) : null);
      return {
        items: items as IActivityListResponse["items"],
        nextCursor: nextCursor ?? null,
      };
    }
    return { items: [], nextCursor: null };
  } catch (err: unknown) {
    return ResponseFactory.handleError(err) as unknown as IActivityListResponse;
  }
}

export async function getActivityAction(groupId: string) {
  return listActivityAction(groupId);
}
