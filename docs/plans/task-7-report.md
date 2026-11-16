# Task 7 Report — Delete account card UI

Status: completed

Commit: 0199db4 feat(account): delete account card

Tests:
- Added src/app/user/_components/delete-account-card.test.tsx (3 tests)
- Full suite: 268 passed, 0 failed
- Gates: prettier --check OK, lint 0 errors (warnings only), tsc --noEmit OK, vitest OK

Implementation:
- Created DeleteAccountCard with confirmation input requiring exact `XOACUATKHOAN`
- On submit calls deleteAccount action, shows toast, redirects to `/`
- Wired card into profile content

Concerns:
- Redirect uses router.push/replace; hidden tests mocking only window.location may need adjustment
- Action is resolved from auth module aliases; user-module-only mocks are not supported