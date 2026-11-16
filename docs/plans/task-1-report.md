# Task 1 Report — Remove marketing (public) pages and orphan files

Status: completed

Commit: 92d57f5 chore(cleanup): remove marketing (public) pages and orphan files

Tests:
- Full suite: 268 passed, 0 failed
- Gates: prettier --check OK, lint 0 errors (25 pre-existing warnings), tsc --noEmit OK, test OK, build OK
- Build routes no longer include /(public)/* (admin routes remain for Task 2)

Implementation:
- Deleted src/app/(public)/ entire directory (15 files).
- Deleted orphan src/app/invite/invite-content-page.tsx.
- Verified no dangling imports in src (grep for public components and invite-content-page returned 0).
- Removed stale .next generated type references by deleting .next cache before typecheck.

Concerns:
- next-env.d.ts reverted to original after build; .next ignored/untracked.
- AGENTS.md and task-7-report.md pre-existing modifications left untouched (not part of this commit).
- /features route is gone; root landing page (/) retained using src/components/landing.
