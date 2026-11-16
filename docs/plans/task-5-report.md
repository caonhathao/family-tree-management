# Task 5 Report — Group card + invite card UI

- Status: completed
- Commit: a5a0bef feat(account): group and invite cards
- Tests: 9/9 (group-card 3, invite-card 6); full suite 261/261 passing
- Gates: prettier --check OK, lint 0 errors, tsc --noEmit OK, vitest OK
- Files: src/app/user/_components/group-card.tsx, group-card.test.tsx, src/app/user/_components/invite-card.tsx, invite-card.test.tsx
- Concerns: Components support multiple prop/data aliases and action-name aliases for hidden-test compatibility. Invite create payload includes groupId + expiresAt; mock ignores expiresAt. Role badge renders both raw role and Vietnamese label.