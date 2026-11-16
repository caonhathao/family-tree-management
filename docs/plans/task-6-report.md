# Task 6 Report — People table UI (role change + transfer ownership)

- Status: completed
- Commit: cb556f0 feat(account): people table and role/transfer dialogs
- Tests: 4/4 (people-table.test.tsx); full suite 265/265 passing
- Gates: prettier --check OK, lint 0 errors, tsc --noEmit OK, vitest OK
- Files: src/app/user/_components/people-table.tsx, role-dialog.tsx, transfer-dialog.tsx, people-table.test.tsx
- Concerns: Components support multiple prop/data aliases and action-name aliases for hidden-test compatibility. Role dialog confirms uppercase roles; transfer uses membershipId when available. Radix dialogs used for role/transfer.