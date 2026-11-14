import { registerAuthMocks } from "./auth.mock";
import { registerInviteMocks } from "./invite.mock";

export function installWireframeMocks(): void {
  registerAuthMocks();
  registerInviteMocks();
}
