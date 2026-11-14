# FE Plan 1 — Mock Foundation + Guest & Onboarding Flows (s01–s06)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the guest-facing frontend surfaces (landing, auth, forgot-password, invite join, group creation) with the approved wireframe implementations, backed by a mock adapter layer so no flow blocks on missing backend APIs, and record every response contract for backend audit.

**Architecture:** A registry-based mock seam inside the server-only `apiRequest` (`src/lib/api/http.client.ts`) intercepts calls by method+path when `FEATURE_WIREFRAME_MOCKS=1`. Pages keep calling existing server actions → `apiClient` URLs → `apiRequest`; the same code path later hits the real backend unchanged. All guest screens become Next 16 App Router pages using the existing shadcn/ui + Tailwind v4 token system; no copy of wireframe `ui.css`.

**Tech Stack:** Next.js 16.1.6 App Router + Turbopack, React 19, TypeScript strict, Tailwind v4, shadcn/ui (Radix, cva), react-hook-form + zod v4, Redux Toolkit (untouched here), vitest 4 + @testing-library/react 16 + jsdom.

**Spec:**
- `docs/plans/2026-11-14-frontend-mock-first-implementation.md` (mock seam rules, contract template, phase order)
- `wireframes/README.md` route table + `wireframes/PLAN.md` hard rules (screens s01, s02, s03, s04-*, s05-*, s06-*)
- `docs/planing-refactor-fe/05-pham-vi-tiem-do.md` (invariants F1–F7), Q11/Q15/Q16 in `docs/planing-refactor-fe/README.md`

**Out of scope (separate later plans):** tree screen s07–s09 (Plan 2), tabs s10–s16 + account s17 (Plan 3), SaaS-shell deletion of `app/admin`, blog, `@editorjs/*` (stage 1 of `04-thu-tu-thuc-hien.md`), `/group` page behavior beyond accepting `groupId` redirect.

---

## Global Constraints

- Work in `project/frontend/` only. pnpm 10, Node 22. Never npm/yarn.
- CI gate order, run in this order after every task: `pnpm exec prettier --check src` → `pnpm lint` → `pnpm typecheck` → `pnpm test`. Before PR close also `pnpm build`.
- Prettier for this package is `singleQuote: false` (double quotes). Do not reformat with backend config.
- All user-facing strings are Vietnamese, spelling **"Đăng ký"** everywhere (never "Đăng kí" — wireframes are inconsistent; this plan normalizes).
- **F3:** every API URL is built from `API_PREFIX` in `src/lib/api/api-client.lib.ts`. No inline `"/api/..."` string anywhere else in `src/`.
- **F5:** no code reads `user.role`, `ADMIN`, `isLeader`. Group context uses `groupId` + `groupRole` only.
- **F6:** every route/menu entry must render a real page; every new anonymous route must be in `publicRoutes` and reachable.
- **F7:** every account path leads to exactly one tree; expired invite never falls through to "create own tree".
- Success envelope everywhere: `{ success, code, message, data }`; field errors add `errors: Record<string, string[]>`.
- Mock flag: server-side only, `process.env.FEATURE_WIREFRAME_MOCKS === "1"` read via `EnvConfig` (literal `process.env` read inside `env-config.lib.ts` only).
- No demo prefills/credentials from wireframes (`ha.nguyen@example.com`, `12345678`, `matkhau123`, `chau.nguyen@example.com`, `Nguyễn Minh Châu`) may appear in `src/`. Seed-only values in `src/mocks/wireframe/db.ts` are allowed and marked `// mock-seed`.
- No fake buttons (wireframes PLAN hard rule): every rendered button performs its action or is absent.
- Contracts: every task touching a domain appends/updating tables in `docs/contracts/<domain>.md` using the Contract Documentation Template from the spec.
- Commit after each task: `git add <task files> && git commit -m "<type>(<scope>): <summary>"`.

---

## Review Focus

Failure modes the spec implies that task tests must pin explicitly (each line is tested in the owning task):

1. **Malformed/expired/absent `?token=`** on `/auth` and `/invite` → show the expired stop state; never silently proceed to create own tree. (Task 8, Task 9)
2. **Unknown email vs wrong password** in login and forgot-password → byte-identical generic response; account enumeration impossible via response shape/timing copy. (Task 3, Task 7)
3. **Second group creation** (`POST /api/group-family` when account already has a tree) → `409` `ONE_TREE_PER_ACCOUNT` with `existingGroupId`, and the only offered action is entering the existing tree. (Task 9)
4. **Nested public routes** `/auth/forgot-password/sent`, `/auth/reset-password?token=…` must pass the proxy anonymously with prefix-matching `isPublicRoute` — no redirect loop to `/auth`. (Task 5)
5. **Wireframe bugs must not be ported**: landing "Đăng ký" button goes to register (not login); reset checkbox starts **unchecked**; back links go to real routes (not `index.html`). (Tasks 6, 7, 10)

---

## File Structure

Create:
- `src/mocks/wireframe/registry.ts` — mock route registry + matcher (pure, no env reads)
- `src/mocks/wireframe/db.ts` — in-memory mock database + `resetMockDb()`
- `src/mocks/wireframe/auth.mock.ts`, `invite.mock.ts`, `group.mock.ts` — handler registration
- `src/mocks/wireframe/index.ts` — `installWireframeMocks()` (registers all domains; idempotent)
- `src/components/auth/auth-shell.tsx`, `auth-banner.tsx` — shared guest screen chrome
- `src/app/auth/forgot-password/page.tsx`, `src/app/auth/forgot-password/sent/page.tsx`, `src/app/auth/reset-password/page.tsx`
- `src/components/landing/landing-header.tsx`, `landing-hero.tsx`, `landing-features.tsx`, `landing-guide.tsx`, `landing-footer.tsx`
- `docs/contracts/auth.md`, `docs/contracts/invite.md`, `docs/contracts/group.md`
- Tests colocated: `src/**/*.test.ts(x)` (vitest `include` pattern).

Modify:
- `src/lib/env/env-config.lib.ts`, `src/lib/api/http.client.ts`, `src/lib/api/api-client.lib.ts`
- `src/proxy.ts` (+ `src/proxy.test.ts`)
- `src/modules/auth/auth.actions.ts`, `src/modules/auth/auth.client-schemas.ts`, `src/modules/auth/auth.dto.ts`
- `src/app/auth/components/auth-content.tsx`, `login-form.tsx`, `signup-form.tsx`
- `src/app/page.tsx`, `src/app/invite/page.tsx` (full rewrite)

Untouched: `app/admin/**`, `app/(public)/**` old marketing components, blog/editorjs code, `familySlice`, `/group` internals.

---

## Task 1: Mock registry + http.client seam + env flag

**Files:**
- Create: `src/mocks/wireframe/registry.ts`, `src/mocks/wireframe/registry.test.ts`
- Modify: `src/lib/env/env-config.lib.ts`, `src/lib/api/http.client.ts`, `src/lib/api/http.client.test.ts` (create)

**Interfaces:**
- Produces:
  ```ts
  // registry.ts
  export interface MockRequestCtx {
    method: HttpMethod;
    path: string;                 // e.g. "/api/invite/inv_9c41f2"
    params: Record<string, string>; // from ":token" segments
    query: URLSearchParams;
    body: unknown;
  }
  export type MockHandler = (ctx: MockRequestCtx) => ApiResponse<unknown>;
  export function registerMock(method: HttpMethod, pattern: string, handler: MockHandler): void; // pattern "/api/invite/:token"
  export function matchMockRequest(method: HttpMethod, url: string, body: unknown): Promise<ApiResponse<unknown> | null>;
  export function clearMocks(): void; // test-only
  ```
  - `EnvConfig.wireframeMocks: boolean`
  - `http.client.ts` intercepts when `EnvConfig.wireframeMocks` is true.

- [ ] **Step 1: Write failing registry tests** — `registry.test.ts`: pattern `/api/invite/:token` matches `GET /api/invite/inv_1` with `params.token === "inv_1"`; wrong method returns null; unmatched path returns null; query string in URL is parsed and not part of path matching; `clearMocks()` empties registry.
- [ ] **Step 2: Run** `pnpm test -- registry.test.ts` → FAIL (module missing).
- [ ] **Step 3: Implement `registry.ts`** — Map keyed `${method} ${pattern}`; convert `:param` segments to a matcher; `matchMockRequest` parses `url` with `new URL(url, "http://mock.local")`, finds matching pattern for method (exact path preferred, then param patterns), returns handler result or null.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Add env flag** — in `env-config.lib.ts` `serverSchema`, add `FEATURE_WIREFRAME_MOCKS: z.enum(["0","1"]).default("0")`; export `wireframeMocks: serverEnv?.FEATURE_WIREFRAME_MOCKS === "1"` in `EnvConfig` (guard: browser side `false`). Note browser branch currently skips zod parse — read the flag only in the server branch.
- [ ] **Step 6: Write failing http seam test** — `http.client.test.ts` (mock `next/headers` and `EnvConfig` like `proxy.test.ts` does): with `wireframeMocks: true` and a registered mock for `POST /api/x`, `apiRequest("/api/x", {method:"POST", body:{}})` resolves the mock envelope without calling `fetch` (assert `global.fetch` not called); with flag false, fetch is called. Mock payload with `success:false, code:409` → `apiRequest` throws `ServiceError` with `code 409` and `errors` preserved (existing error path must work unchanged).
- [ ] **Step 7: Implement the seam** in `http.client.ts` after URL build, before fetch:
  ```ts
  if (EnvConfig.wireframeMocks) {
    const mocked = await matchMockRequest(method, url, options.body);
    if (mocked) return mocked as ApiResponse<T>;
  }
  ```
  Unmatched mock-mode requests fall through to real fetch (fails loudly — desired).
- [ ] **Step 8: Run** `pnpm test -- registry.test.ts http.client.test.ts` → PASS. Then full `pnpm test`, `pnpm typecheck`, `pnpm lint`.
- [ ] **Step 9: Commit** `feat(mocks): wireframe mock registry and apiRequest seam`.

## Task 2: F3 — API_PREFIX centralization + new auth endpoints

**Files:**
- Modify: `src/lib/api/api-client.lib.ts`, create `src/lib/api/api-client.test.ts`
- [ ] **Step 1: Write failing test** — `api-client.test.ts`: `API_PREFIX === "/api"`; `apiClient.auth.loginBase.url === "/api/auth/login-base"`; `apiClient.auth.forgotPassword.url === "/api/auth/forgot-password"`; `apiClient.groupFamily.createGroup.method === "POST"`; every `url` value in the tree starts with `/api`.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** — `export const API_PREFIX = "/api";` rewrite all entries as template literals `${API_PREFIX}/...` (include the plain-string blog entries). Add new entries: `auth.forgotPassword: { url: \`${API_PREFIX}/auth/forgot-password\`, method: "POST" }`, keep existing `auth.resetPassword`. No other behavioral change — every existing import keeps resolving.
- [ ] **Step 4: Run → PASS; grep gate:** `rg -n '"/api/' project/frontend/src --glob '!api-client.lib.ts'` → 0 hits outside that file (adjust: strings in `proxy.ts` publicRoutes are page routes `/auth…`, `/api/auth/*` entries in publicRoutes will be deleted in Task 5, not in this task — if grep hits them, leave for Task 5).
- [ ] **Step 5: Commit** `refactor(api): build every URL from API_PREFIX (F3)`.

## Task 3: Mock db + auth domain handlers + contract doc

**Files:**
- Create: `src/mocks/wireframe/db.ts`, `src/mocks/wireframe/auth.mock.ts`, `src/mocks/wireframe/index.ts`, `src/mocks/wireframe/auth.mock.test.ts`, `docs/contracts/auth.md`

**Interfaces:**
- Produces:
  ```ts
  // db.ts
  export interface MockUser { id: string; email: string; fullName: string; groupId: string | null; }
  export interface MockInvite { token: string; status: "valid" | "expired"; groupName: string; inviterName: string; role: "VIEWER"; expiresAt: string; groupId: string; }
  export interface MockGroup { id: string; name: string; ownerId: string; }
  export const mockDb: { users: MockUser[]; invites: MockInvite[]; groups: MockGroup[] };
  export function resetMockDb(): void;
  // index.ts
  export function installWireframeMocks(): void; // idempotent; registers all domains
  ```
- Session tokens: `accessToken = "mock." + userId`; `mockUserIdFromToken(token)` exported from `db.ts` (Task 5 proxy uses it).

- [ ] **Step 1: Write failing auth.mock.test.ts** (call `matchMockRequest` after `installWireframeMocks()`, `beforeEach clearMocks()+resetMockDb()`):
  - `POST /api/auth/register` `{fullName,email,password}` → `{success:true,code:200,data:{user:{id,fullName,email,groupId:null},tokens:{accessToken:"mock.<id>",…}}}`; duplicate email → `code 400, errors:{email:["Email đã được sử dụng"]}`.
  - `POST /api/auth/register?token=<valid>` → user gets `groupId: invite.groupId` and the invite group gains the user as VIEWER member; response `data.group = { id, name, role:"VIEWER" }`; `token=<expired>` → `404 errors:{token:["INVITE_EXPIRED"]}`.
  - `POST /api/auth/login-base` unknown email → and wrong password → **identical** `401` envelope: `{success:false,code:401,message:"Email hoặc mật khẩu không đúng",data:null}` (assert both responses deep-equal).
  - `GET /api/auth/me` with body null and URL carrying no auth (registry doesn't see headers) → to keep testable, mock reads token from `query.__mockToken` **or** handler ctx extension: implement `matchMockRequest(method, url, body, headers?)` — 4th param added in this task, `http.client` passes its assembled headers. `me` returns `{user}` from token, or `401` `{message:"Không xác thực"}`.
  - `POST /api/auth/forgot-password` → always `200 {data:null}`, same envelope for known/unknown email.
  - `POST /api/auth/reset` `{password, token}` → `200` for seeded reset token `rst_valid` (add `resetTokens: string[]` to db); otherwise `400 errors:{token:["RESET_TOKEN_INVALID"]}`.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** `db.ts` (seeds marked `// mock-seed`: invite `inv_9c41f2` valid → group `grp_demo` "Nhà họ Nguyễn – Trần", inviter "Nguyễn Thanh Hà", expiry +7 days; invite `inv_old` expired; reset token `rst_valid`), `auth.mock.ts`, `index.ts`. Update `registry.ts` + `http.client.ts` for optional `headers` ctx field.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Write `docs/contracts/auth.md`** — template table rows for register/login-base/me/forgot-password/reset/logout, with the exact request/response shapes above and Backend status column (existing / needs audit / needs new API: forgot-password = **needs new API**).
- [ ] **Step 6: Commit** `feat(mocks): auth domain mock handlers with seeded db + auth contract doc`.

## Task 4: Server actions for guest auth flows

**Files:**
- Modify: `src/modules/auth/auth.actions.ts`, `src/modules/auth/auth.dto.ts`, `src/modules/auth/auth.client-schemas.ts`
- [ ] **Step 1: Write failing test `src/modules/auth/auth.actions.test.ts`** — `vi.mock("@/lib/api/http.client")`: `forgotPasswordAction({email})` posts to `apiClient.auth.forgotPassword.url`; `resetPasswordAction({password, token})` posts `{password, token}` to `apiClient.auth.resetPassword.url` and on success clears cookies; `registerAction` accepts optional `token` and forwards it as `?token=` in the URL (assert mocked `apiRequest` call args).
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** — new DTOs `IForgotPasswordDto { email: string }`, `IResetPasswordDto { password: string; token?: string }` in `auth.dto.ts`; actions in `auth.actions.ts` following the existing `ResponseFactory.handleError` pattern; extend `IRegisterDto` with `token?: string`. Client-side schemas unchanged (`RegisterSchema` min 8 password stays).
- [ ] **Step 4: Run → PASS + `pnpm typecheck`.**
- [ ] **Step 5: Commit** `feat(auth): forgot/reset server actions, register token passthrough`.

## Task 5: Proxy — public routes prefix matching, guest routes, mock bypass

**Files:**
- Modify: `src/proxy.ts`, `src/proxy.test.ts`
- [ ] **Step 1: Write failing tests (extend existing proxy.test.ts):**
  - `isPublicRoute` prefix behavior: `/auth/forgot-password/sent` and `/auth/reset-password` pass anonymously (currently fails — exact `includes()` check); `/authorization` does NOT pass (prefix must be segment-boundary: `path === r || path.startsWith(r + "/")`).
  - publicRoutes now: `"/"`, `"/auth"`, `"/auth/forgot-password"`, `"/auth/reset-password"`, `"/invite"`, `"/features"` (old page still exists this plan) — the four `/api/auth/*` entries **deleted** (F6 violation).
  - mock mode (`vi.mock` EnvConfig `wireframeMocks:true`): request to `/group` with cookie `access_token=mock.u1` → next() with `x-user-id: u1`, backend verify never called; request without cookie → passes through (no redirect); `/api` 401 branch disabled.
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** — segment-boundary prefix matcher; route list above; early branch `if (EnvConfig.wireframeMocks) { … }` using `mockUserIdFromToken` from Task 3; **no `x-user-role` header added in mock branch** (F5). Logged-in-on-`/auth*` redirect (existing L141) preserved for real mode; in mock mode redirect to `/` stays (landing).
- [ ] **Step 4: Run → PASS; full `pnpm test`.**
- [ ] **Step 5: Commit** `fix(proxy): segment publicRoutes + wireframe mock bypass`.

## Task 6: Auth shell + login/register screens (s03, s02)

**Files:**
- Create: `src/components/auth/auth-shell.tsx`, `src/components/auth/auth-shell.test.tsx`, `src/components/auth/auth-banner.tsx`
- Modify: `src/app/auth/components/auth-content.tsx`, `login-form.tsx`, `signup-form.tsx` (rewrite bodies to wireframe layout; keep export names `AuthContent`, `LoginForm`, `SignupForm`)
- Create: `src/app/auth/components/login-form.test.tsx`, `signup-form.test.tsx`

**Interfaces:**
- Produces (consumed by Tasks 7–9):
  ```tsx
  <AuthShell mode="login" | "signup" backHref={string}>…children…</AuthShell> // auth-bar + centered card + greet pane (login: bg-primary; signup: bg-accent), width lg:60%, no sidebar
  <AuthBanner tone="info" | "warn" | "danger">{children}</AuthBanner>          // left-border tone banner (bg-muted / #fffbeb / #fef2f2)
  ```
- Reads search params: `mode` (default `"login"`), `callbackUrl` (default `"/"`), `token` (string, optional). `token` presence flips register copy and shows banner; token validity resolved by the action response, not pre-flight.

- [ ] **Step 1: Failing component tests** (render with `<Suspense>`, mock `next/navigation` searchParams, `vi.mock` action modules):
  - Login card shows H3 "Đăng nhập vào tài khoản", desc "Điền thông tin đăng nhập vào bên dưới để tiếp tục", labels Email/Mật khẩu, link "Quên mật khẩu?" → `/auth/forgot-password`, submit "Đăng nhập", separator "hoặc", footer "Chưa có tài khoản? Đăng ký ngay" (spelling asserted).
  - Invalid email → field error "Email không hợp lệ"; password < 8 → "Mật khẩu tối thiểu 8 ký tự".
  - Action rejects 401 → form-level text "Email hoặc mật khẩu không đúng" (Review Focus 2: same message regardless of cause).
  - Success → `window.location.href = callbackUrl || "/"` (keep existing behavior).
  - Signup with `?token=`: submit label "Tạo tài khoản và tham gia"; success shows toast "Đã tạo tài khoản"/"Tiếp theo, tạo cây gia phả của riêng bạn." + link "Tạo cây gia phả" → `/invite`. No-token success also goes to `/invite` (F7: no tree-less end state).
  - Signup with expired-token response 404 INVITE_EXPIRED: banner danger "Link mời không còn hiệu lực" and submit stays disabled thereafter (Review Focus 1/5).
  - `EnvConfig.wireframeMocks === true` → Google button not rendered (no fake OAuth in mock mode).
- [ ] **Step 2: Run → FAIL.**
- [ ] **Step 3: Implement** shell + banners (tokens via Tailwind classes `bg-primary`, `bg-[var(--accent)]`, `border-[var(--border)]`, radius `rounded-lg`, heights `h-10` inputs; icon `Eye`/`EyeOff` from lucide replacing `◉`), forms with react-hook-form + existing zod schemas; greet pane H2 "Chào bạn!" + per-mode desc from wireframe ("Nhập thông tin để tiếp tục" / "Tạo tài khoản để dựng cây gia phả của riêng bạn"). Back button "‹ Quay lại" → `callbackUrl === "/" ? "/" : callbackUrl` (real route, not index.html).
- [ ] **Step 4: Run → PASS; `pnpm typecheck && pnpm lint`.**
- [ ] **Step 5: Update `docs/contracts/auth.md`** Frontend state column (login: error 401 copy; register: conflict/banner states).
- [ ] **Step 6: Commit** `feat(auth): wireframe auth shell + login/register screens`.

## Task 7: Forgot-password flow (s04 ×3 + reset)

**Files:**
- Create: `src/app/auth/forgot-password/page.tsx` (+ `form.tsx` client comp), `src/app/auth/forgot-password/sent/page.tsx`, `src/app/auth/reset-password/page.tsx` (+ client form), tests `*.test.tsx` for the three
- [ ] **Step 1: Failing tests** quoting wireframe copy verbatim:
  - Forgot page: H3 "Quên mật khẩu", desc "Nhập email, ta sẽ gửi link đặt lại mật khẩu", field-desc "Không nhớ email? Liên hệ chủ nhóm để được giúp.", submit "Gửi link đặt lại mật khẩu", link "Về đăng nhập" → `/auth?mode=login`. On submit (any response) → `router.push("/auth/forgot-password/sent?email=…")`.
  - Sent page: H3 "Đã gửi link", desc "Kiểm tra hộp thư của bạn", banner exact: "Nếu email này đã đăng ký, bạn sẽ nhận được link đặt lại mật khẩu trong vài phút. Câu trả lời này giống nhau dù email có tồn tại hay không." Codebox label "Email vừa dùng" + `?email=` value (sanitized). Button "Gửi lại" re-invokes `forgotPasswordAction` (real resend, no fake link) → toast "Đã gửi".
  - Reset page (`?token=`): warn banner "Đổi mật khẩu sẽ khiến bạn bị đăng xuất khỏi mọi thiết bị, kể cả những thiết bị đang dùng cây này." Fields "Mật khẩu mới"/"Nhập lại mật khẩu mới"; mismatch error "Mật khẩu nhập lại không khớp"; checkbox "Tôi hiểu mình sẽ phải đăng nhập lại ở mọi thiết bị" starts **unchecked** and submit disabled until checked **and** form valid (Review Focus 5). Success → toast "Đã đổi mật khẩu"/"Bạn đã bị đăng xuất khỏi mọi thiết bị." + link "Đăng nhập với mật khẩu mới" → `/auth?mode=login`. Action error RESET_TOKEN_INVALID → banner danger "Link đặt lại không hợp lệ hoặc đã hết hạn." + only "Về đăng nhập".
- [ ] **Step 2: Run → FAIL. Step 3: Implement** (reuse `AuthShell mode="signup"`, `AuthBanner`, existing inputs; icons Mail/AlertTriangle lucide). **Step 4: Run → PASS.**
- [ ] **Step 5: Update `docs/contracts/auth.md`** — forgot/reset rows Frontend states; note reset link one-time.
- [ ] **Step 6: Commit** `feat(auth): forgot-password, sent, reset screens`.

## Task 8: Invite join + expired stop (s05 ×2) at `/invite?token=`

**Files:**
- Modify: `src/app/invite/page.tsx` (rewrite), `src/app/invite/components/join-card.tsx`, tests
- [ ] **Step 1: Failing test `invite-page.test.tsx`** — page is a server component fetching `GET apiClient.invite.getInviteInfo(token)`; render outcomes:
  - valid: "Nguyễn Thanh Hà mời bạn vào nhóm" style lines from **response data** (`inviterName`, `groupName`), label "Vai trò khi vào" + badge "Người xem" + "không sửa được cây", question "Bạn có muốn tham gia nhóm này không?", primary "Đăng nhập và tham gia" → `/auth?mode=login&token=<t>`, footer "Chưa có tài khoản? Đăng ký và tham gia" → `/auth?mode=register&token=<t>`, expiry line "Link hết hạn: {dd/MM/yyyy}" (plan requirement absent from wireframe).
  - expired/404: stop card ⧖→lucide `Hourglass`, "Link mời không còn hiệu lực", body "Link này đã hết hạn hoặc không tồn tại (bị thu hồi). Nhờ chủ nhóm tạo link mới để vào nhóm.", only button "Về trang chủ" → `/`. Assert **no** link/button anywhere on the expired screen pointing to register or tree creation (Review Focus 1).
  - logged-in (mock session) + valid token → renders join CTA that POSTs `groupFamily.joinGroup` then redirects `/group?groupId=<id>` (real join, not fake).
  - no `?token` → handled by Task 9 (creation screen).
- [ ] **Step 2: Run → FAIL. Step 3: Implement** centered card (max-w-sm, no AuthShell per wireframe). **Step 4: Run → PASS.**
- [ ] **Step 5: Add `docs/contracts/invite.md`** rows for GET invite info + join (shapes pinned in spec doc §Join By Invite).
- [ ] **Step 6: Commit** `feat(invite): join and expired stop screens`.

## Task 9: Group creation + 409 conflict (s06 ×2) at `/invite` (no token)

**Files:**
- Modify: `src/mocks/wireframe/db.ts` (users carry `groupId`), create `src/mocks/wireframe/group.mock.ts` + `group.mock.test.ts`, `src/app/invite/components/create-group.tsx`, update `src/app/invite/page.tsx` branch, `docs/contracts/group.md`
- [ ] **Step 1: Failing mock test** — `POST /api/group-family` `{name}`: fresh user → 200 `{id, name, role:"OWNER"}` and db updates `user.groupId`; user already has group → 409 `{message:"Tài khoản đã có cây gia phả", data:{existingGroupId, existingGroupName}, errors:{group:["ONE_TREE_PER_ACCOUNT"]}}`.
- [ ] **Step 2: Failing page test** — token absent + anonymous → `redirect("/auth?mode=register&callbackUrl=/invite")`; logged-in with group → conflict screen: H3 "Bạn đã có một cây rồi", desc "Một tài khoản chỉ quản lý được một cây gia phả.", warn banner interpolating real email + group name, single button "Vào cây hiện có của tôi" → `/group?groupId=<existing>`; logged-in without group → form screen: H3 "Tạo cây gia phả của bạn", desc "Bạn sẽ là chủ nhóm và có quyền sửa mọi thứ trong cây", info banner "Bạn vào thẳng màn Quản lý gia phả. Thành viên khác chỉ vào được sau khi bạn gửi link mời.", label "Tên nhóm", field-desc "Tên này hiện ở đầu thanh bên và trên cây của mọi người. Cây tự lấy tên nhóm — không đặt riêng.", submit "Tạo nhóm và vào cây", validation 2–60 chars "Tên nhóm tối thiểu 2 ký tự"; success → `router.push(/group?groupId=…)` (cross-plan note below).
- [ ] **Step 3: Run → FAIL. Step 4: Implement** (group mock registers `POST /api/group-family`, conflict via db.groupId; page reuses AuthShell card `max-w-[34rem]`, no greet pane). **Step 5: Run → PASS.**
- [ ] **Step 6: `docs/contracts/group.md`** — create-group row with 409 shape from spec doc §Create Family; Backend status: existing, needs conflict audit.
- [ ] **Step 7: Commit** `feat(group): create tree + one-tree conflict screens`.

**Cross-plan note:** `/group` remains the old page until Plan 2; mock `groupId`s won't load real tree data there. Acceptable — Plan 1 gate is unit/e2e render of the flow up to the redirect.

## Task 10: Landing s01 at `/`

**Files:**
- Modify: `src/app/page.tsx` (rewrite to landing)
- Create: `src/components/landing/landing-header.tsx`, `landing-hero.tsx`, `landing-features.tsx`, `landing-guide.tsx`, `landing-footer.tsx`, `landing-tree.tsx` (client, static `@xyflow/react` view), `src/app/landing.test.tsx`
- [ ] **Step 1: Failing test** — H1 "Gìn giữ hồn cốt gia đình / Nối dài sợi dây huyết thống" (two lines), lead paragraph verbatim, section H2 "Cách Gia phả giúp bạn kết nối cội nguồn", 3 feature cards with H3s "Dựng cây gia phả" / "Kỷ niệm bên cạnh cây" / "Cả nhà cùng dùng, an toàn" and all six sub-item titles/lines verbatim; CTA H2 "Xây cây của nhà bạn trong 4 bước" with 4 step labels verbatim; button "Xem hướng dẫn từng bước" → `/#huong-dan` and guide section id present; footer text verbatim; header: logo "Gia phả" → `/`, buttons "Đăng nhập" → `/auth?mode=login` and **"Đăng ký" → `/auth?mode=register`** (wireframe bug deliberately fixed — Review Focus 5); anonymous mode only. (No session-dependent header this plan; logged-in "Vào cây" belongs to Plan 3 account work.)
- [ ] **Step 2: Run → FAIL. Step 3: Implement** — hero tree: `LandingTree` renders the 7 sample names as non-draggable React Flow nodes (data props `// mock-seed`-free marketing sample, no real IDs, no API); lucide icons for ⇅⚭▣◈⇱☰ = `Network, Save, Images, CalendarHeart, Link2, History`; sticky header `backdrop-blur`. Old `app/(public)` routes stay untouched this task (they still build).
- [ ] **Step 4: Run → PASS. Step 5: Commit** `feat(landing): s01 landing replaces root page`.

## Task 11: Whole-plan verification

- [ ] **Step 1:** `pnpm test` — all suites pass.
- [ ] **Step 2:** `pnpm exec prettier --check src` → clean; `pnpm lint` → 0 errors; `pnpm typecheck` → 0 errors; `pnpm build` → success.
- [ ] **Step 3: Grep gates** (all must return 0 in `project/frontend/src/`): `rg '"/api/' -g '!api-client.lib.ts'` (except Task-5-owned `publicRoutes` page strings, which must not contain `/api` — old `/api/auth/*` entries deleted in Task 5, assert `rg '"/api/' src/proxy.ts` = 0); `rg 'ha\.nguyen@example|12345678|matkhau123|chau\.nguyen|Đăng kí'`; `rg 'x-user-role|getRoleFromToken|isLeader' src/proxy.ts src/app/auth src/components/auth src/app/invite src/app/page.tsx src/components/landing` → 0 in new surfaces.
- [ ] **Step 4: Manual smoke (mock mode)** — `echo "FEATURE_WIREFRAME_MOCKS=1" >> .env.local` (never commit), `pnpm dev`, walk: `/` → Đăng ký → create account (toast + CTA to `/invite`) → `/invite` → 409 absent (fresh) → create group → redirect `/group?groupId=grp_…` (old page may error — cross-plan) → open `/invite?token=inv_9c41f2` → join screen renders → open `/invite?token=dead` → expired stop → `/auth?mode=login` wrong password → generic 401 copy → forgot flow → sent shows email → reset with `rst_valid` → success + login link. Then remove flag, re-verify `/auth` login real path untouched.
- [ ] **Step 5: PR body checklist** — paste F1–F7 lines from `05-pham-vi-tiem-do.md` §Cách dùng; this plan ships no payload (guest flows use fixed server actions), F1/F2/F4 marked N/A-with-reason, F3/F5/F6/F7 asserted by Task 11 grep gate + tests.
- [ ] **Step 6: Commit** `chore(frontend): plan1 verification gates`.

---

## Assumptions & resolved wireframe conflicts (spec-owner sign-off items)

1. Reset screen: public route `/auth/reset-password?token=` chosen over README's `/user/secure` mapping — the in-app security screen (s04-forgot-reset reused) belongs to Plan 3/s17; both use this component.
2. Landing "Đăng ký" → register (wireframe link bug fixed). Back links → real routes.
3. Spelling normalized to "Đăng ký" everywhere.
4. Login success redirect uses existing `callbackUrl` mechanism; landing never auto-redirects (Q11).
5. Google button hidden in mock mode (no fake button rule); kept in real mode.
6. Forgot "Gửi lại" performs a real resend action call (idempotent server-side) instead of navigating back.
7. `clientRef`/`localId`/`If-Match` untouched here — they arrive with Plan 2 (tree write path).
