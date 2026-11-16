import { registerAuthMocks } from "./auth.mock";
import { registerInviteMocks } from "./invite.mock";
import { registerGroupMocks } from "./group.mock";
import { registerFamilyMocks } from "./family.mock";
import { registerPhotoMocks } from "./photos.mock";
import { registerActivityMocks } from "./activity.mock";
import { registerEventMocks } from "./events.mock";
import { registerUserMocks } from "./user.mock";

export function installWireframeMocks(): void {
  registerAuthMocks();
  registerInviteMocks();
  registerGroupMocks();
  registerFamilyMocks();
  registerPhotoMocks();
  registerActivityMocks();
  registerEventMocks();
  registerUserMocks();
}
