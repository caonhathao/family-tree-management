# Baseline gate (frontend)

Chạy trong `project/frontend` trên worktree `refactor-fix-ui`, trước khi bắt đầu refactor UI.

| Lệnh | Kết quả | Ghi chú |
|---|---|---|
| `pnpm exec prettier --check "src/**/*.{ts,tsx}"` | 223 file flagged | Chỉ khác CRLF→LF trên Windows; CI chạy Linux nên pass. Không phải lỗi format thực sự. |
| `pnpm lint` | không chạy riêng (gate sau) | — |
| `pnpm typecheck` (`tsc --noEmit`) | PASS (exit 0) | — |
| `pnpm test` (vitest) | 260 pass / 6 fail | 6 fail pre-existing do backend không chạy; không liên quan UI (trash-page, activity-page...). Khớp handoff. |

Các module sau so với baseline này. Prettier gate trên máy Windows luôn báo CRLF — đánh giá theo nội dung, không theo line ending.
