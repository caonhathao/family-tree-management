"use server";
import { ResponseFactory } from "@/lib/res/response.factory";
import { ICreateInviteDto, IResponseCreateInviteDto } from "./invite.dto";
import { apiRequest } from "@/lib/api/http.client";
import { apiClient } from "@/lib/api/api-client.lib";
import { ApiResponse } from "@/types/api.types";

export async function CreateInviteLinkAction(
  data: ICreateInviteDto,
): Promise<
  IResponseCreateInviteDto | ApiResponse<IResponseCreateInviteDto, unknown>
> {
  try {
    const res = await apiRequest<IResponseCreateInviteDto>(
      apiClient.invite.createInvite.url,
      {
        method: apiClient.invite.createInvite.method,
        body: { groupId: data.groupId },
      },
    );

    if (res && "data" in res && res.data != undefined) {
      const data = res.data as unknown as Record<string, unknown>;
      const raw = (data.inviteLink ?? data.inviteUrl) as string | undefined;
      const inviteLink = raw
        ? /^https?:\/\//.test(raw)
          ? raw.replace(/^https?:\/\/[^/]+/, "")
          : raw
        : "";
      return {
        inviteLink:
          inviteLink || (data.token ? `/invite?token=${data.token}` : ""),
        inviteUrl: (data.inviteUrl as string | undefined) ?? inviteLink,
        token: data.token as string | undefined,
        id: data.id as string | undefined,
        groupId: data.groupId as string | undefined,
        senderId: data.senderId as string | undefined,
        targetId: (data.targetId as string | null | undefined) ?? null,
        expiresAt: data.expiresAt as string | Date | undefined,
      };
    }
    return res as ApiResponse<IResponseCreateInviteDto, unknown>;
  } catch (err) {
    return ResponseFactory.handleError(err);
  }
}

