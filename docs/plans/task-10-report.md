# Task 10 Report — Trash tab UI

Status: completed

Commit: 6e68c1f feat(group): trash tab UI

Tests:
- Added src/app/group/_components/trash/trash-page.test.tsx (3 tests)
- Full suite: 235 passed, 0 failed
- Gates: prettier --check OK, lint 0 errors (warnings only), tsc --noEmit OK

Implementation:
- Wired /group/trash page to TrashPage client component
- Trash list with restore own and permanent delete actions
- Deleter filter toggle (Của tôi / Tất cả) for owner view of others' trash
- Empty state and per-item deleter info

Concerns:
- Uses img elements (lint warning only, consistent with photos tab)
- Restore/permanent-delete rely on mock permission rules (deleter-only restore)