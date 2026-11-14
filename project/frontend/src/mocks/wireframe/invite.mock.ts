import { API_PREFIX } from "@/lib/api/api-client.lib";
import { registerMock } from "./registry";
import { mockDb } from "./db";
import type { MockRequestCtx } from "./registry";

export function registerInviteMocks(): void {
  registerMock("GET", `${API_PREFIX}/invite/:token`, (ctx: MockRequestCtx) => {
    const token = ctx.params.token;
    const invite = mockDb.invites.find(
      (i) => i.token === token && i.status === "valid",
    );
    if (!invite) {
      return {
        success: false,
        code: 404,
        message: "Link mời không còn hiệu lực",
        data: null,
        errors: { token: ["INVITE_EXPIRED"] },
      };
    }
    return {
      success: true,
      code: 200,
      message: "OK",
      data: {
        token: invite.token,
        status: "valid",
        groupName: invite.groupName,
        inviterName: invite.inviterName,
        role: invite.role,
        expiresAt: invite.expiresAt,
        groupId: invite.groupId,
      },
    };
  });
}
