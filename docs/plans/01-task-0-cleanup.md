# Task 0: Baseline & dọn dẹp trước refactor

> **For agentic workers:** Plan nhỏ, chạy tuần tự từng step, không cần TDD (không đổi code sản phẩm).

**Goal:** Chốt baseline gate xanh + commit nốt thay đổi wireframe còn treo, để mọi module sau có điểm so sánh sạch.

**Spec:** `docs/plans/00-overview.md`

## Bối cảnh

- Repo đang dirty: `docs/wireframe/assets/ui.css` (chỉ đổi comment về `--on-primary`), và nhiều file ngoài phạm vi (`project/backend/*`, `project/frontend/{dockerfile,next-env.d.ts,next.config.ts,package.json,pnpm-lock.yaml}`).
- Handoff ghi "Tests: 260/266 pass; 6 fail pre-existing (backend not running)".
- `docs/handoff-ui.md` untracked (chưa commit).

## Steps

- [ ] **Step 1: Xem chính xác trạng thái git**

Run: `git status --short`
Expected: thấy ` M docs/wireframe/assets/ui.css`, `?? docs/handoff-ui.md`, `?? docs/plans/`, và danh sách file ngoài phạm vi.

- [ ] **Step 2: Commit riêng thay đổi wireframe**

```bash
git add docs/wireframe/assets/ui.css docs/handoff-ui.md
git commit -m "docs(wireframe): clarify --on-primary comment and add UI handoff"
```

- [ ] **Step 3: Commit bộ plan**

```bash
git add docs/plans/
git commit -m "docs(plans): add per-module UI refactor plans"
```

- [ ] **Step 4: Chạy gate baseline trong `project/frontend`**

Run lần lượt:
```bash
cd project/frontend
pnpm exec prettier --check .
pnpm lint
pnpm typecheck
pnpm test
```
Expected: prettier PASS, lint PASS (nếu fail ở file ngoài phạm vi thì ghi lại, **không** sửa), typecheck PASS, test = đúng baseline trong handoff (260 pass / 6 fail do backend không chạy).

- [ ] **Step 5: Ghi baseline vào plan**

Ghi số liệu thật vào `docs/plans/_baseline.md` (dạng bảng: lệnh / kết quả / số test pass-fail / file fail). Nếu lệch handoff, ghi rõ lệch ở đâu — các module sau so với file này.

- [ ] **Step 6: Commit**

```bash
git add docs/plans/_baseline.md
git commit -m "docs(plans): record frontend gate baseline"
```

## Acceptance

- `git status --short` không còn `docs/` dirty.
- `docs/plans/_baseline.md` tồn tại với số liệu thật của 4 lệnh gate.
- Không có file `project/**` nào bị stage.
