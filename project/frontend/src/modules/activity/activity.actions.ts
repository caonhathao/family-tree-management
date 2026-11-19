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
    const res = await apiRequest<IActivityListResponse>(
      apiClient.activity.list.url(groupId),
      {
        method: apiClient.activity.list.method,
        query: {
          cursor: params.cursor ?? undefined,
          limit: params.limit ?? 10,
          action: params.action || undefined,
          actionType: params.actionType || undefined,
          target: params.target || undefined,
          targetType: params.targetType || undefined,
          from: params.from || undefined,
          to: params.to || undefined,
        },
      },
    );
    if (res && "data" in res && res.data != undefined) {
      const data = res.data as IActivityListResponse;
      return {
        items: Array.isArray(data.items) ? data.items : [],
        nextCursor: data.nextCursor ?? null,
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

