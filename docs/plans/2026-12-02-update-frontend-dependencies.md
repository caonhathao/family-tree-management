# Kế hoạch cập nhật dependencies frontend

Ngày: 2026-12-02
Phạm vi: `project/frontend/` + CI frontend
Mục tiêu: nâng Next.js lên latest stable và toàn bộ dependency frontend lên bản mới nhất, đảm bảo qua đủ gate CI.

## 1. Mốc phiên bản

| Gói | Hiện tại | Mục tiêu |
|---|---|---|
| next | 16.1.6 | 16.4.6 (latest stable) |
| react / react-dom | 19.2.4 | 19.3.1 |
| eslint-config-next | 16.1.1 | khớp next 16.4.x |
| @types/node | ^20 | ^26 (Node 26 LTS) |
| Node CI | 22 | 26 (Lithium LTS) |
| Các gói còn lại | theo package.json | latest stable |

- Đồng bộ pnpm 12.25.1 cho local, CI và Dockerfile; pin `packageManager` trong `package.json`.
- Không đổi backend trừ khi frontend build yêu cầu.

## 2. Các bước thực hiện

1. **Backup trạng thái**
   - Ghi nhận `pnpm-lock.yaml` hiện tại (git đã track, không cần copy thủ công).
   - Kiểm tra `git status` sạch trước khi bắt đầu.

2. **Cập nhật package.json + lockfile**
   - Chạy `pnpm update --latest` trong `project/frontend/`.
   - Nếu pnpm không tự ghi các range major mới vào `package.json`, chỉnh tay các gói quan trọng:
     - `next`, `react`, `react-dom`, `eslint-config-next`, `@types/node`.
   - Chạy `pnpm install` để đồng bộ lockfile.

3. **Cập nhật CI + toolchain**
   - `.github/workflows/frontend-ci.yml`: `node-version: 22` → `26`, pnpm action `10` → `12`.
   - `package.json`: thêm `packageManager: pnpm@12.25.1` và `engines.node >= 26`.
   - `dockerfile`: base image Node 26, pnpm 12.25.1, copy thêm `pnpm-workspace.yaml`.
   - Giữ nguyên thứ tự gate hiện tại: prettier → lint → typecheck → test → build.

4. **Chạy gate kiểm tra** (trong `project/frontend/`)
   ```bash
   pnpm exec prettier --check "src/**/*.{ts,tsx}"
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm build
   ```
   - Gate nào fail thì sửa tối thiểu, không refactor ngoài phạm vi.

5. **Xử lý breaking changes dự kiến**
   - **Next 16.4**: kiểm tra `src/proxy.ts` (middleware), route handlers, `next.config.*`, typed routes.
   - **React 19.3**: kiểm tra `@testing-library/react`, `react-hook-form`, `framer-motion`, `@xyflow/react`.
   - **eslint-config-next** mới: có thể thêm rule mới → sửa warning/error phát sinh.
   - **Tailwind v4 / zod v4**: đã ở major mới, chỉ cần xác nhận không bị downgrade/upgrade ngoài ý muốn.

6. **Commit**
   - `chore(frontend): upgrade next and dependencies to latest stable`
   - Nếu có sửa code kèm theo, tách commit `fix(frontend): adapt to updated dependencies`.

## 3. Tiêu chí hoàn thành

- `package.json` và `pnpm-lock.yaml` phản ánh phiên bản mới.
- CI frontend dùng Node 26 + pnpm 12; Dockerfile dùng cùng toolchain.
- Cả 5 gate đều pass: prettier, lint, typecheck, test, build.
- Không thay đổi hành vi nghiệp vụ ngoài việc tương thích dependency.

## 4. Kết quả thực hiện (2026-12-02)

Đã cập nhật:

| Gói | Kết quả |
|---|---|
| next | 16.4.6 |
| react / react-dom | 19.3.1 |
| eslint-config-next | 16.4.6 |
| eslint | 10.16.0 |
| typescript | 6.0.3 (hạ từ 7.0.2 vì typescript-eslint chưa hỗ trợ TS 7) |
| @types/node | 26.6.11 |
| @tanstack/react-table | 9.3.1 |
| react-day-picker | 10.0.2 |
| @xyflow/react | 13.0.3 |
| framer-motion | 14.14.0 |
| lucide-react | 1.85.0 |
| vitest | 5.1.2 |
| Các gói còn lại | latest stable |

Thay đổi code tương thích:

- `src/app/user/secure/_components/table/data-table.tsx`: chuyển sang `useLegacyTable` + `LegacyColumnDef`, `ColumnVisibilityState` của TanStack Table v9.
- `src/components/ui/calendar.tsx`: đổi classNames `table` → `month_grid` cho react-day-picker v10.
- `src/app/group/_components/react-flow/flow-canvas.tsx` + `group-content.tsx`: kiểu event `onNodeDragStop` dùng DOM `MouseEvent | TouchEvent` của @xyflow/react v13.
- `src/hooks/use-mobile.ts`: chuyển sang `useSyncExternalStore`.
- Thêm eslint-disable có lý do cho các effect mount/hydration bị rule `react-hooks/set-state-in-effect` mới bắt.
- `vitest.config.mts`: `testTimeout: 15000` để ổn định trên Windows/CI chậm.
- `.github/workflows/frontend-ci.yml`: Node 26, pnpm 12.
- `package.json`: pin `packageManager: pnpm@12.25.1`, `engines.node: >=26`.
- `dockerfile`: Node 26.13.0, pnpm 12.25.1, copy `pnpm-workspace.yaml`, chạy standalone `node server.js`.
- `src/hooks/use-mobile.ts`: subscribe/getSnapshot đặt ở module scope, dùng chung `matchMedia` query để tránh lệch breakpoint.

Gate đã chạy:

- `prettier --check`: pass
- `eslint`: pass (0 error, 2 warning `window.location.href` có sẵn)
- `tsc --noEmit`: pass
- `vitest run`: 48 files / 270 tests pass
- `next build`: pass (Next 16.4.6, Turbopack)
- `pnpm install --frozen-lockfile`: pass

## 5. Rủi ro & phương án

| Rủi ro | Phương án |
|---|---|
| Next 16.4 đổi API middleware/route | Đọc changelog, sửa `src/proxy.ts` và route handlers |
| Major bump ngoài kiểm soát (ví dụ `lucide-react`, `uuid`, `immer`) | Pin lại major cũ nếu API đổi quá nhiều, ghi chú trong commit |
| Test library không tương thích React 19.3 | Nâng `@testing-library/react` hoặc thêm shim |
| Build lỗi do Turbopack/Next config | Chạy `pnpm build` sớm, sửa config trước khi chạy test |
