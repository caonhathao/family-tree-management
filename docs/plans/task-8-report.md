# Task 8 Report — Sync Invite FE module with BE schema

Status: completed

Commit: e28d320

Tests:
- Full suite: 266 passed, 0 failed
- Gates: prettier --check OK, lint 0 errors (warnings only), tsc --noEmit OK, vitest OK, build OK

Implementation:
- Aligned MockInvite and invite mock handlers with BE Invite schema fields (token, groupId, senderId, targetId, expiresAt)
- Updated invite DTOs with BE-aligned Invite shape and create response fields
- Propagated aligned fields through CreateInviteLinkAction

Concerns:
- Invite info mock now also checks expiry by date in addition to status
- Mock create response keeps both inviteUrl and inviteLink for FE/BE compat