"use server";

import { IDraftFamilyData } from "@/types/draft.types";
import { ResponseFactory } from "@/lib/res/response.factory";
import { ApiResponse } from "@/types/api.types";
import { apiRequest } from "@/lib/api/http.client";
import { apiClient } from "@/lib/api/api-client.lib";

export async function GetFamilyData(
  groupId: string,
): Promise<IDraftFamilyData | ApiResponse<IDraftFamilyData, unknown>> {
  try {
    const res = await apiRequest<IDraftFamilyData>(
      apiClient.tree.getFamily.url(groupId),
      {
        method: apiClient.tree.getFamily.method,
      },
    );

    if (res && "data" in res && res.data != undefined) {
      return res.data;
    }
    return ResponseFactory.error({
      message: "Family not found",
      code: 404,
    });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

