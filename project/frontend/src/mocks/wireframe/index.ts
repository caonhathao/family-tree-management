import { registerAuthMocks } from "./auth.mock";
import { registerInviteMocks } from "./invite.mock";
import { registerGroupMocks } from "./group.mock";
import { registerFamilyMocks } from "./family.mock";

export function installWireframeMocks(): void {
  registerAuthMocks();
  registerInviteMocks();
  registerGroupMocks();
  registerFamilyMocks();
}
