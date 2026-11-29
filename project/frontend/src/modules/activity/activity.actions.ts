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
    const page = params.page ?? 1;
    const limit = params.limit ?? 10;
    const res = await apiRequest<IActivityListResponse>(
      apiClient.activity.list.url(groupId, page, limit),
      {
        method: apiClient.activity.list.method,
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
      const meta = (res as { meta?: { pagination?: { hasNextPage?: boolean } } })
        .meta;
      return {
        items: items as IActivityListResponse["items"],
        nextCursor: meta?.pagination?.hasNextPage ? String(page + 1) : null,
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

