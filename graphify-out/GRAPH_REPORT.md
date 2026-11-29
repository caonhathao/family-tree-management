# Graph Report - wireframe-redesign  (2026-11-02)

## Corpus Check
- 443 files · ~201,014 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 47 file(s) not represented in the graph (top: (none) 21, .prisma 12, .mermaid 4)

## Summary
- 3003 nodes · 7999 edges · 167 communities (116 shown, 51 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 252 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Prisma Service Core
- App Root & Prisma Module
- Auth API & Response Messages
- Auth Forms Login Signup
- Event & Recurrence DTOs
- Event & Member Form UI
- Admin User Editor UI
- RBAC Decorators & Recurrence
- Blog & Calendar UI Components
- Blog Feature Pages
- Prisma Error Mapping
- Prisma Error Classes
- Frontend Dev Dependencies
- Cloudinary & Env Services
- Guards & Exception Filter
- Frontend Runtime Dependencies
- Family Tree Canvas UI
- Error Code Enum
- Backend Dependencies
- Wireframe Runtime ui.js
- Group Family Controller
- Auth Service Methods
- Backend Dev Dependencies
- Wireframe Tree Editor
- Blog Controller
- Recurrence & Event Email
- API Envelope & Exceptions
- Auth Controller Endpoints
- Frontend Config & Sidebar
- Wireframe Role Flow Plan
- shadcn UI Primitives
- Sheet Component
- Frontend CI Workflow
- Notifications API
- Tree Panel & Events UI
- Icon Library Registry
- Frontend Group Schemas
- Group Family DTOs
- Search & Table UI
- Wireframe Tree Operations
- Backend CI Workflow
- Auth & 404 Pages
- Backend Refactor Phases
- Backend Package Manifest
- Backend TS Config
- Editor.js Blog Editor
- Response Contract Design
- Data Table & Users UI
- shadcn Components Config
- Frontend API Client
- Frontend TS Config
- Feature Overview Docs
- Member Photo & Ownership
- Backend Decision Log
- Invite Service & DTOs
- Redux Store Slices
- App Route Layouts
- ERD Data Models
- Backend Security Fixes
- General User Flow Diagram
- Group Member Controller
- Family Actions & DTOs
- Blog Media Controller
- Pending Features Roadmap
- Scope Removal Decisions
- Core ERD Entities
- Backend NPM Scripts
- Header & Drawer UI
- Repo Conventions AGENTS
- Prisma Best Practices
- Invite Controller
- Navigation & Branding
- Root Layout & Providers
- Public Header & Footer
- Frontend Family Schemas
- Release Invariants
- User Update & Upload
- Admin User Endpoints
- Family DTO Validators
- Frontend Response Factory
- Project Overview Docs
- Activity Log Design
- Trash & Media Ownership
- Jest Test Config
- Proxy Middleware RBAC
- Password Reset & Verification
- Relationships & Generations
- User Response Types
- User Controller & Service
- Root Docs Overview
- Auth & Session Model
- React Flow Tree Node
- Env Validation Rules
- Wireframe Build Plan
- Frontend NPM Scripts
- Frontend Architecture Docs
- Active Infrastructure Map
- Backend Conventions Docs
- Backend ESLint Config
- Tree Label Helpers
- Response Envelope Contract
- Concurrent Edit If-Match
- Role-First Wireframe Hub
- Share Link Lifecycle
- Family Tree Sync Flow
- File Type Validator
- Base Auth DTO
- Pin Member DTO
- User Profile DTOs
- Frontend ESLint Config
- Brand Logo Identity
- 404 Illustration Asset
- Target Type Enum
- Activity Log UI Wireframe
- OTP Verification DTO
- Scheduled Jobs Services
- Change Password DTO
- E2E Upload Fixture
- Vitest Config
- Response Factory Methods
- Auth Providers Enum
- Nest CLI Config
- Prisma CLI Config
- React Version Overrides
- Backend Build TSConfig
- Vercel Deploy Config
- User Role Enum
- Action Type Enum
- Request OTP DTO
- Unknown Avatar Asset
- Trash Expiry UI
- Events View Wireframe
- JSON Export Wireframe
- ESLint RC Dependency
- Jest Type Deps
- CSS Module Types
- Bcrypt Dependency
- Dotenv Dependency
- Bcrypt Type Deps
- PostCSS Config
- Scroll Animation Config
- Parent Relation Helpers
- Events Table Render
- Print Export PDF PNG

## God Nodes (most connected - your core abstractions)
1. `cn()` - 192 edges
2. `BaseError` - 107 edges
3. `Button()` - 101 edges
4. `@nestjs/common` - 75 edges
5. `Toaster()` - 71 edges
6. `ApiResponse` - 58 edges
7. `GetCurrentUserId` - 55 edges
8. `PrismaService` - 47 edges
9. `ErrorCode` - 47 edges
10. `next` - 46 edges

## Surprising Connections (you probably didn't know these)
- `data-needs-perm / data-roles Permission Gating` --semantically_similar_to--> `RBAC Decorators (@Roles, @Leader, @GetUser, @GetUserId)`  [INFERRED] [semantically similar]
  docs/plans/2026-10-03-wireframe-role-flows.md → project/backend/AGENTS.md
- `Standardized API Response Envelope` --semantically_similar_to--> `Automatic Response Envelope (TransformInterceptor)`  [INFERRED] [semantically similar]
  project/backend/README.md → AGENTS.md
- `Mojibake Vietnamese Comments (Leave Alone)` --semantically_similar_to--> `No New CSS Tokens/Colors (reuse assets/ui.css)`  [INFERRED] [semantically similar]
  AGENTS.md → docs/plans/2026-10-03-wireframe-role-flows.md
- `Role-First Wireframe Hub (4 Flows: Khách/Owner/Editor/Viewer)` --semantically_similar_to--> `Frontend Routes (/, /auth, /group, /user/*, /admin/*)`  [INFERRED] [semantically similar]
  docs/plans/2026-10-03-wireframe-role-flows.md → project/frontend/README.md
- `Unknown Avatar Placeholder (unknow.webp)` --references--> `AdminSidebarClient()`  [INFERRED]
  project/frontend/public/img/unknow.webp → project/frontend/src/app/admin/_components/sidebar/admin-sidebar-client.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Backend RBAC Enforcement Stack** — project_backend_readme_three_layer_guard_chain, project_backend_agents_rbac_decorators, project_backend_gemini_rbac_integrity_testing, project_backend_agents_service_error, project_backend_agents_response_factory [INFERRED 0.85]
- **Cross-App Family-Tree Data Flow** — project_backend_readme_family_tree_sync_api, project_backend_agents_prisma_transaction_pattern, project_frontend_readme_draft_origin_pattern, project_frontend_readme_react_flow_dagre_tree, project_backend_gemini_flat_list_tree_building [INFERRED 0.85]
- **Wireframe Role-Flow Rebuild Task Chain** — docs_plans_2026_10_03_wireframe_role_flows_screen_split_by_stage, docs_plans_2026_10_03_wireframe_role_flows_git_mv_renames, docs_plans_2026_10_03_wireframe_role_flows_strip_dev_sim_controls, docs_plans_2026_10_03_wireframe_role_flows_wireframes_plan_md, docs_plans_2026_10_03_wireframe_role_flows_playwright_verification, docs_plans_2026_10_03_wireframe_role_flows_role_query_param [EXTRACTED 1.00]
- **Backend RBAC guard chain** — docs_architecture_map_guards, docs_project_overview_rbac, docs_architecture_map_request_path, docs_architecture_map_controller_service_pattern [EXTRACTED 1.00]
- **Frontend layered architecture (component → action → service → Prisma)** — docs_project_overview_service_action_module_pattern, docs_architecture_map_service_action_module_pattern, docs_project_overview_server_client_components, docs_architecture_map_frontend_infrastructure, docs_architecture_map_prisma_singleton [EXTRACTED 1.00]
- **Server action error/success contract** — docs_api_response_flow_responsefactory, docs_api_response_flow_serviceerror, docs_api_response_flow_actionresponse, docs_api_response_flow_actionerror, docs_api_response_flow_service_layer_rules, docs_api_response_flow_unauthorized_error_bug [EXTRACTED 1.00]
- **BE 7 Mandatory Invariants as PR Review Gate** — docs_planing_refactor_be_05_pham_vi_tiem_do_i1_group_scope, docs_planing_refactor_be_05_pham_vi_tiem_do_i2_no_dead_userid, docs_planing_refactor_be_05_pham_vi_tiem_do_i3_group_id_in_route, docs_planing_refactor_be_05_pham_vi_tiem_do_i4_single_version_bump, docs_planing_refactor_be_05_pham_vi_tiem_do_i5_activity_log_same_tx, docs_planing_refactor_be_05_pham_vi_tiem_do_i6_one_account_one_group, docs_planing_refactor_be_05_pham_vi_tiem_do_i7_media_owner [EXTRACTED 1.00]
- **FE 7 Mandatory Invariants (F1-F7) as PR Review Gate** — docs_planing_refactor_fe_05_pham_vi_tiem_do_f1_no_client_identity, docs_planing_refactor_fe_05_pham_vi_tiem_do_f2_no_derived_values, docs_planing_refactor_fe_05_pham_vi_tiem_do_f3_api_prefix, docs_planing_refactor_fe_05_pham_vi_tiem_do_f4_if_match_409, docs_planing_refactor_fe_05_pham_vi_tiem_do_f5_no_removed_fields, docs_planing_refactor_fe_05_pham_vi_tiem_do_f5b_photoid_snapshot, docs_planing_refactor_fe_05_pham_vi_tiem_do_f6_real_pages, docs_planing_refactor_fe_05_pham_vi_tiem_do_f7_one_tree [EXTRACTED 1.00]
- **Two-Axis Permission Model (Tree by Role, Media by Owner) Across FE and BE Plans** — docs_planing_refactor_fe_readme_two_axis_permission_model, docs_planing_refactor_fe_02_pham_vi_sua_s15_two_axis_permissions, docs_planing_refactor_fe_06_workflow_user_two_axis_permissions_workflow, docs_planing_refactor_be_readme_d15_media_ownership, docs_planing_refactor_be_05_pham_vi_tiem_do_i7_media_owner [INFERRED 0.95]
- **Luồng xác thực khách: đăng nhập, đăng ký, quên mật khẩu** — wireframes_s02_register_registration, wireframes_s03_login_login, wireframes_s04_forgot_request_reset, wireframes_s04_forgot_sent_reset_sent, wireframes_s04_forgot_reset_new_password [EXTRACTED 1.00]
- **Luồng token mời qua xác nhận, đăng nhập và đăng ký** — wireframes_s05_join_join_confirmation, wireframes_s03_login_token_preservation, wireframes_s02_register_token_registration_mode, wireframes_s05_join_expired_invite_stop [EXTRACTED 1.00]
- **Luồng tạo cây và xử lý xung đột một cây vĩnh viễn** — wireframes_s06_create_create_tree, wireframes_s06_create_group_name_is_tree_name, wireframes_s06_create_conflict_existing_tree, wireframes_plan_single_permanent_tree [EXTRACTED 1.00]
- **Destructive-action confirmation pattern (typed confirm + explicit loss list + no preselected option)** — wireframes_s08_member_form_type_to_confirm_delete, wireframes_s09_save_conflict_overwrite_confirmation, wireframes_s11_trash_forever_delete_dialog, wireframes_s17_profile_account_deletion_confirm, wireframes_s17_profile_ownership_transfer_dialog, wireframes_s09_save_conflict_no_preselected_option [INFERRED 0.90]
- **Role/permission-based visibility gating across screens** — wireframes_s07_tree_permission_gated_menu, wireframes_s10_activity_role_gate, wireframes_s10_activity_viewer_scope_note, wireframes_s12_albums_caneditalbum, wireframes_s12_albums_visiblephotos, wireframes_s14_share_manage_owner_only_gate, wireframes_s15_share_readonly_guest_role, wireframes_s16_import_export_import_export_hub [INFERRED 0.85]
- **Photo-to-tree-node assignment flow (shared photo id, pinned snapshot, album dialog)** — wireframes_s07_tree_assign_photo_dialog, wireframes_s08_member_form_setphoto, wireframes_s08_member_form_pinned_profile_photo_snapshot, wireframes_s12_albums_assign_photo_to_member, wireframes_s12_albums_single_photo_per_node [INFERRED 0.90]
- **User Identity and Access Control Cluster** — graphs_family_mamangement_system_erd_drawio_user, graphs_family_mamangement_system_erd_drawio_userprofile, graphs_family_mamangement_system_erd_drawio_account, graphs_family_mamangement_system_erd_drawio_session, graphs_family_mamangement_system_erd_drawio_verification [INFERRED 0.85]
- **Family Tree Core Cluster** — graphs_family_mamangement_system_erd_drawio_user, graphs_family_mamangement_system_erd_drawio_family, graphs_family_mamangement_system_erd_drawio_familymember, graphs_family_mamangement_system_erd_drawio_relationship [EXTRACTED 1.00]
- **Social Group Membership Cluster** — graphs_family_mamangement_system_erd_drawio_user, graphs_family_mamangement_system_erd_drawio_group, graphs_family_mamangement_system_erd_drawio_groupmember, graphs_family_mamangement_system_erd_drawio_invite [INFERRED 0.85]
- **Authentication Flow: Register / Login produce User and Session records** — graphs_family_mamangement_system_flow_general_drawio_register, graphs_family_mamangement_system_flow_general_drawio_login, graphs_family_mamangement_system_flow_general_drawio_user_entity, graphs_family_mamangement_system_flow_general_drawio_session [INFERRED 0.85]
- **Family Tree Structure: Family, Member and Relationship** — graphs_family_mamangement_system_flow_general_drawio_create_family, graphs_family_mamangement_system_flow_general_drawio_family, graphs_family_mamangement_system_flow_general_drawio_member, graphs_family_mamangement_system_flow_general_drawio_relationship [INFERRED 0.85]
- **Group Management: Group and Group member records** — graphs_family_mamangement_system_flow_general_drawio_create_group, graphs_family_mamangement_system_flow_general_drawio_join_group, graphs_family_mamangement_system_flow_general_drawio_group, graphs_family_mamangement_system_flow_general_drawio_group_member [INFERRED 0.85]
- **Backend E2E Image Upload Fixture Assets** — project_backend_test_1099451_testphoto, project_backend_test_1099451_upload_fixture, project_backend_test_1099451_jpeg_binary [INFERRED 0.75]
- **Family Tree logo brand lockup (glyph + wordmark + tagline)** — project_frontend_public_img_family_tree_logo_tree_glyph, project_frontend_public_img_family_tree_logo_wordmark, project_frontend_public_img_family_tree_logo_tagline [EXTRACTED 1.00]
- **Logo visual identity system (palette + genealogy metaphor + lockup)** — project_frontend_public_img_family_tree_logo_logo, project_frontend_public_img_family_tree_logo_palette, project_frontend_public_img_family_tree_logo_family_genealogy_visual_metaphor, project_frontend_public_img_family_tree_logo_tree_glyph [INFERRED 0.75]
- **404 Not-Found Illustration Composition (Art + 404 Badge + Warning Motifs + Caption)** — project_frontend_public_img_not_found_notfoundart, project_frontend_public_img_not_found_browser_window_404_badge, project_frontend_public_img_not_found_warning_triangle_motifs, project_frontend_public_img_not_found_vietnamese_404_caption, project_frontend_public_img_not_found_decorative_3d_props [EXTRACTED 1.00]

## Communities (167 total, 51 thin omitted)

### Community 0 - "Prisma Service Core"
Cohesion: 0.05
Nodes (52): PrismaService, ApiDataResponse, RegisterDto, AuthLoginInfoAccount, AuthResponse, AuthUser, AuthUserProfile, FamilyMemberData (+44 more)

### Community 1 - "App Root & Prisma Module"
Cohesion: 0.04
Nodes (32): @nestjs/jwt@^11.0.2, PrismaModule, AppController, AppService, CLOUDINARY_PROVIDER, CloudinaryModule, EnvConfigModule, envValidationSchema (+24 more)

### Community 2 - "Auth API & Response Messages"
Cohesion: 0.07
Nodes (20): HttpStatus, ResponseFactory, InvalidMessage, InvalidMessageResponse, ValidMessage, ValidMessageResponse, DeleteAccountDto, GoogleLoginDto (+12 more)

### Community 3 - "Auth Forms Login Signup"
Cohesion: 0.10
Nodes (60): LoginForm(), LoginFormProps, SignupForm(), SignupFormProps, FamilyInfoForm(), BaseForm(), ChangeEmailForm(), ChangePasswordForm() (+52 more)

### Community 4 - "Event & Recurrence DTOs"
Cohesion: 0.05
Nodes (7): CreateEventDto, CreateRecurrenceDto, QueryEventsDto, UpdateEventDto, EventController, EventService, RecurrenceRule

### Community 5 - "Event & Member Form UI"
Cohesion: 0.14
Nodes (48): FooterTable(), DayEventsDialog(), buildDefaultValues(), EventForm(), EventFormValues, NewFamilyMemberForm(), NewFamilyForm(), NewGroupForm() (+40 more)

### Community 6 - "Admin User Editor UI"
Cohesion: 0.09
Nodes (40): FeatureEditorInternal(), FeatureEditorProps, formSchema, columns, IUserFormProps, toLocalISODate(), UpdateUserForm(), ProfilePage() (+32 more)

### Community 7 - "RBAC Decorators & Recurrence"
Cohesion: 0.06
Nodes (25): Roles(), ROLES_KEY, mockVerifyIdToken, TxMock, ExpandOccurrencesOptions, OccurrenceSlot, FamilyDto, IBiographyContent (+17 more)

### Community 8 - "Blog & Calendar UI Components"
Cohesion: 0.12
Nodes (49): BlogActionsCell(), Pagination(), EventCalendar(), EventCalendarDayButton(), FamilySettingDrawer(), DeleteEventDialog(), FormDatePicker(), GroupCard() (+41 more)

### Community 9 - "Blog Feature Pages"
Cohesion: 0.07
Nodes (37): FeatureEditor(), FeatureEditorInternal, FeatureEditorProps, FeaturesPage(), columns, BlogPage(), BlogContentPage(), DataTableProps (+29 more)

### Community 10 - "Prisma Error Mapping"
Cohesion: 0.04
Nodes (54): ErrorCode, errorCodeToClass, PrismaAccelerateProjectDisabledError, PrismaAccelerateQueryTimeoutError, PrismaAccelerateResponseSizeLimitExceededError, PrismaAccelerateServerError, PrismaAccelerateUnauthorizedError, PrismaColumnDoesNotExistError (+46 more)

### Community 11 - "Prisma Error Classes"
Cohesion: 0.04
Nodes (54): BaseError, PrismaAccelerateEngineStartError, PrismaAccelerateInvalidDataSourceError, PrismaAccelerateInvalidParametersError, PrismaAcceleratePlanLimitReachedError, PrismaAccelerateVersionNotSupportedError, PrismaAuthenticationFailedError, PrismaConnectionPoolTimeoutError (+46 more)

### Community 12 - "Frontend Dev Dependencies"
Cohesion: 0.05
Nodes (52): devDependencies, babel-plugin-react-compiler@1.0.0, depcheck@^1.4.7, eslint@^9, eslint-config-prettier@^10.1.8, eslint-plugin-prettier@^5.5.5, @faker-js/faker@^10.3.0, jsdom@^30.0.1 (+44 more)

### Community 13 - "Cloudinary & Env Services"
Cohesion: 0.05
Nodes (7): CloudinaryService, EnvConfigService, ResendService, Exception, EditorBlock, EditorData, BlogMediaService

### Community 14 - "Guards & Exception Filter"
Cohesion: 0.06
Nodes (18): AppModule, JwtPayloadWithRt, IS_LEADER_KEY, AllExceptionsFilter, AuthenticatedRequest, GroupLeaderGuard, AuthenticatedRequest, RolesGuard (+10 more)

### Community 15 - "Frontend Runtime Dependencies"
Cohesion: 0.04
Nodes (47): dependencies, cloudinary@^2.9.0, clsx@^2.1.1, cmdk@^1.1.1, @dagrejs/dagre@^2.0.4, date-fns@^4.1.0, framer-motion@^12.30.0, google-auth-library@^10.5.0 (+39 more)

### Community 16 - "Family Tree Canvas UI"
Cohesion: 0.10
Nodes (33): UserPage(), IFamilyInfoProps, FlowFitView(), GroupContentPage(), nodeTypes, GroupContentWrapper(), SidebarGroupServer(), GroupPage() (+25 more)

### Community 17 - "Error Code Enum"
Cohesion: 0.05
Nodes (42): ErrorCode, BAD_REQUEST, CONFLICT, CONTENT_EMPTY, CREATED_FAILED, CREATED_SUCCESS, DELETED_SUCCESS, DESC_EMPTY (+34 more)

### Community 18 - "Backend Dependencies"
Cohesion: 0.05
Nodes (41): dependencies, bcrypt@^6.0.0, class-transformer@^0.5.1, class-validator@^0.14.3, cloudinary@^2.8.0, date-fns@^4.4.0, @faker-js/faker@^10.2.0, joi@^18.0.2 (+33 more)

### Community 19 - "Wireframe Runtime ui.js"
Cohesion: 0.09
Nodes (35): applyRole(), attachDrag(), move(), up(), autoWireDialogs(), boot(), can(), closeDialog() (+27 more)

### Community 20 - "Group Family Controller"
Cohesion: 0.11
Nodes (4): GetCurrentUserId, UpdateGroupFamilyDto, GroupFamilyController, GroupFamilyService

### Community 21 - "Auth Service Methods"
Cohesion: 0.11
Nodes (9): BusinessException, AuthService, ChangeEmailDto, LoginBaseDto, AuthActionData, AuthLoginInfoData, AuthResult, AuthStatusData (+1 more)

### Community 22 - "Backend Dev Dependencies"
Cohesion: 0.06
Nodes (35): devDependencies, dotenv@^17.2.3, eslint@^9.18.0, eslint-plugin-prettier@^5.2.2, jest@^30.0.0, @nestjs/cli@^11.0.0, @nestjs/schematics@^11.0.0, @nestjs/testing@^11.0.1 (+27 more)

### Community 23 - "Wireframe Tree Editor"
Cohesion: 0.06
Nodes (20): Assign photo to node dialog, Delete-whole-tree confirmation dialog, markDirty() — enable Save on tree change, PanelEditor (draggable editor panel), applyMode() — data-driven add vs edit mode, Member Form Dialog (add/edit), setPhoto() — set node photo + provenance label, Conflict dialog (3-step, no preselected option) (+12 more)

### Community 24 - "Blog Controller"
Cohesion: 0.09
Nodes (3): BlogController, BlogService, UpdateBlogDto

### Community 25 - "Recurrence & Event Email"
Cohesion: 0.08
Nodes (15): react-email@^6.9.2, RecurrenceService, EventEmailService, button, card, container, EventNotificationEmailProps, footer (+7 more)

### Community 26 - "API Envelope & Exceptions"
Cohesion: 0.13
Nodes (13): ApiResponse, PaginationMeta, StatusCode, BYPASS_TRANSFORM_KEY, BusinessExceptionOptions, ErrorCodeConfig, ErrorMessagesMap, toTypedPrismaError() (+5 more)

### Community 27 - "Auth Controller Endpoints"
Cohesion: 0.23
Nodes (5): GetCurrentUser, AuthController, AuthActionResponse, AuthLoginInfoResponse, AuthStatusResponse

### Community 28 - "Frontend Config & Sidebar"
Cohesion: 0.17
Nodes (23): nextConfig, AdminSidebarClient(), data, SidebarGroupClient(), FeatureMenu(), features, data, SideBarProfile() (+15 more)

### Community 29 - "Wireframe Role Flow Plan"
Cohesion: 0.08
Nodes (26): Bảng GROUPS điều hướng theo vai trò, Danh mục bốn luồng theo vai trò, Luồng vào nhóm bằng link mời, Kế hoạch sản phẩm theo flow, Bốn luồng vai trò: Khách, Chủ nhóm, Biên tập, Người xem, Công cụ đổi vai trò và tham số role trên URL, Nền tảng shadcn/ui new-york và Tailwind v4, Bảng phân quyền dùng chung (+18 more)

### Community 30 - "shadcn UI Primitives"
Cohesion: 0.12
Nodes (28): MemberSelect(), AlertDialogMedia(), AvatarBadge(), AvatarGroup(), AvatarGroupCount(), CardAction(), Command(), CommandEmpty() (+20 more)

### Community 31 - "Sheet Component"
Cohesion: 0.10
Nodes (25): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetPortal(), SheetTitle() (+17 more)

### Community 32 - "Frontend CI Workflow"
Cohesion: 0.07
Nodes (29): concurrency, cancel-in-progress, group, run, BACKEND_API_URL, NEXT_PUBLIC_GOOGLE_CLIENT_ID, SITE_URL, jobs (+21 more)

### Community 33 - "Notifications API"
Cohesion: 0.09
Nodes (3): QueryNotificationsDto, NotificationController, NotificationService

### Community 34 - "Tree Panel & Events UI"
Cohesion: 0.14
Nodes (21): EVENT_TYPE_LABEL, FamilyEventsList(), handleDeleteAll(), handleOpenFamilyMemberForm(), handleSaveFamilyDraft(), IPanelEditorProps, Toaster(), ToastType (+13 more)

### Community 35 - "Icon Library Registry"
Cohesion: 0.07
Nodes (27): Ai, AntDesignIcon, AppIcon, Bi, BootstrapIcon, BoxIcon, Bs, Ci (+19 more)

### Community 36 - "Frontend Group Schemas"
Cohesion: 0.08
Nodes (25): CreateGroupFamilySchema, UpdateGroupFamilySchema, ResponseUpdateGroupMemberDto, UpdateGroupMemberDto, AUTH_TYPE, LOGIN, PASSWORD, REGISTER (+17 more)

### Community 37 - "Group Family DTOs"
Cohesion: 0.13
Nodes (15): CreateGroupFamilyDto, DeletedGroupData, DeletedGroupResponse, GroupData, GroupDetail, GroupDetailResponse, GroupListEntry, GroupListResponse (+7 more)

### Community 38 - "Search & Table UI"
Cohesion: 0.19
Nodes (20): formSchema, SearchBar(), SearchProps, PanelEditor(), ToggleThemeButton(), DropdownMenu(), DropdownMenuContent(), DropdownMenuLabel() (+12 more)

### Community 39 - "Wireframe Tree Operations"
Cohesion: 0.08
Nodes (20): CornerStack (calendar + family info + options drawers), draw() — redraw tree from mock members, Find member in tree dialog, focusNode() — pan/zoom to a member node, Tree Canvas (flow-wrap #flow), descendantsOf() — BFS over PARENT relations, norm() — trim + lowercase name normalisation for confirm, Permanent delete confirmation dialog (+12 more)

### Community 40 - "Backend CI Workflow"
Cohesion: 0.08
Nodes (25): concurrency, cancel-in-progress, group, run, jobs, test, name, on (+17 more)

### Community 41 - "Auth & 404 Pages"
Cohesion: 0.18
Nodes (15): AuthContent(), AuthPage(), NotFoundPage(), ScrollToTop(), features, HomeSections(), sectionContent, HomePage() (+7 more)

### Community 42 - "Backend Refactor Phases"
Cohesion: 0.12
Nodes (9): Step 2.2b — POST /family/:groupId/changes Batch Endpoint, Backend Answers to FE Questions (2026-09-27), R1 — POST /api/v1/family/:groupId/changes (Batch, Main Write Path), R1.1-R1.9 Batch Endpoint Requirements, BE Supplement from FE Survey (06), buildTree Selector (derived tree), New FamilyState Shape (origin + dirty + status), §0 — Requests to Backend (Hard Prerequisite) (+1 more)

### Community 43 - "Backend Package Manifest"
Cohesion: 0.08
Nodes (24): author, google-auth-library@^10.5.0, react-dom@^19.2.8, description, eslint-config-prettier@^10.0.1, prettier@^3.4.2, supertest@^7.0.0, ts-loader@^9.5.2 (+16 more)

### Community 44 - "Backend TS Config"
Cohesion: 0.08
Nodes (24): compilerOptions, allowSyntheticDefaultImports, declaration, emitDecoratorMetadata, esModuleInterop, experimentalDecorators, forceConsistentCasingInFileNames, incremental (+16 more)

### Community 45 - "Editor.js Blog Editor"
Cohesion: 0.11
Nodes (21): @editorjs/editorjs@^2.31.3, @editorjs/embed@^2.8.0, @editorjs/header@^2.8.8, @editorjs/image@^2.10.3, @editorjs/list@^2.0.9, @editorjs/marker@^1.4.0, FeatureEditorInternal(), FeatureStaticContent() (+13 more)

### Community 46 - "Response Contract Design"
Cohesion: 0.13
Nodes (11): ActionError, ActionSuccess<T>, ApiResponse<T, ME> envelope, Error hierarchy, IErrorResponse, IPaginationBase<T>, isActionError() type guard, ISuccessResponse (+3 more)

### Community 47 - "Data Table & Users UI"
Cohesion: 0.23
Nodes (18): DataTable(), DataTableProps, IPagination, IPaginationProps, DataTableProps, UserContentPage(), DataTable(), DropdownMenuCheckboxItem() (+10 more)

### Community 48 - "shadcn Components Config"
Cohesion: 0.10
Nodes (19): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+11 more)

### Community 49 - "Frontend API Client"
Cohesion: 0.18
Nodes (13): apiClient, apiRequest(), ApiRequestOptions, HttpMethod, isApiResponse(), BlogMediaService, cleanupOrphanedMedia(), UpdatefamilyInfo() (+5 more)

### Community 50 - "Frontend TS Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 51 - "Feature Overview Docs"
Cohesion: 0.16
Nodes (17): Admin Panel feature, Albums & Media feature, Blog Management feature, Feature Overview (10 implemented / 1 partial / 8 planned), Interactive Family Tree feature, User Authentication feature, Authentication System, Blog Management (+9 more)

### Community 52 - "Member Photo & Ownership"
Cohesion: 0.15
Nodes (4): PATCH /group-family/:groupId/transfer-ownership, Reversed Items: B5 pinnedMemberId and 03 §3, FE Scope Additions (03), Reversed FE Items (FE-B4 pinnedMemberId, §11 layout banner)

### Community 53 - "Backend Decision Log"
Cohesion: 0.12
Nodes (7): Backend Refactor Plan (README), Backend Decisions D1-D16, Product Model: One Person One Tree, FE Backend Requests R1/R2 (Hard Prerequisites), Frontend Decisions Q1-Q17, Frontend Refactor Plan (README), Two-Axis Permission Model (Tree by Role, Media by Owner)

### Community 54 - "Invite Service & DTOs"
Cohesion: 0.14
Nodes (7): CreateInviteDto, InviteService, InviteData, InviteInfoData, InviteInfoResponse, InviteResponse, InviteSenderProfile

### Community 55 - "Redux Store Slices"
Cohesion: 0.16
Nodes (12): @reduxjs/toolkit@^2.11.2, DeleteFamilyAction(), SyncFamilyAction(), eventsSlice, EventsState, initialState, deleteFamily, saveFamilyDraft (+4 more)

### Community 56 - "App Route Layouts"
Cohesion: 0.27
Nodes (13): AdminSidebarServer(), AdminLayout(), dynamic, GroupLayout(), FeaturesLayout(), dynamic, ProfileLayout(), FieldSeparator() (+5 more)

### Community 57 - "ERD Data Models"
Cohesion: 0.20
Nodes (17): Event Scheduler Flow (cron), Album (ERD model), Blog (ERD model), BlogMedia (ERD model), EmailLog (ERD model), Event (ERD model), EventInstance (ERD model), EventRecurrence (ERD model) (+9 more)

### Community 58 - "Backend Security Fixes"
Cohesion: 0.12
Nodes (4): MembershipService.assertCan(userId, groupId, level), BE Scope Fix (02), BE Execution Order (04) — 5 Phases, Current Violation List (Must Reach Zero)

### Community 59 - "General User Flow Diagram"
Cohesion: 0.21
Nodes (17): Create family, Create group, Create member, Create relationship, Family, Group, Group member, Join group (+9 more)

### Community 61 - "Family Actions & DTOs"
Cohesion: 0.18
Nodes (13): IFamilyDto, IResponseCreateFamilyDto, IResponseFamilyDto, IResponseUpdateFamilyDto, IUpdateFamilyDto, IRelationshipDto, ResponseRelationshipDto, FamilyState (+5 more)

### Community 63 - "Pending Features Roadmap"
Cohesion: 0.15
Nodes (10): Invite Cleanup Flow (cron), Verification (ERD model), admin-sidebar data.genetal bug, Album & Photo Management gap, Backend Stubs (albums, events), Verification / Email Verification gap, Event Management gap, Notification System gap (+2 more)

### Community 64 - "Scope Removal Decisions"
Cohesion: 0.16
Nodes (3): BE Scope Removal (01), FE Scope Removal (01), Table of Removed Features

### Community 65 - "Core ERD Entities"
Cohesion: 0.19
Nodes (16): Account, ActivityLog, Album, Event, Family, FamilyMember, Group, GroupMember (+8 more)

### Community 66 - "Backend NPM Scripts"
Cohesion: 0.12
Nodes (16): scripts, build, format, lint, lint:fix, lint:src, postinstall, start (+8 more)

### Community 67 - "Header & Drawer UI"
Cohesion: 0.33
Nodes (12): FamilyInfoDrawer(), UserMenu(), Avatar(), AvatarFallback(), AvatarImage(), DropdownMenuGroup(), Tabs(), TabsContent() (+4 more)

### Community 68 - "Repo Conventions AGENTS"
Cohesion: 0.17
Nodes (7): Backend App (NestJS 11 + Prisma 7.2 + PostgreSQL), Frontend App (Next.js 16 App Router + React 19), Global PrismaModule, Next 16 proxy.ts Middleware (RBAC + Silent Refresh), Prisma pg Driver Adapter (PrismaPg), Server-side Auth Utils (src/lib/middleware/auth.lib.ts), HTTP Client (fetch wrapper with interceptors)

### Community 69 - "Prisma Best Practices"
Cohesion: 0.14
Nodes (5): Join Link States (valid/expired/used as separate stops), Family-Tree Sync API (atomic tree upsert), 23 Prisma Models (User/Auth, Family, Groups, Events, Notifications, Content, Activity), Redux Toolkit Store (family/user/blog slices), Relationship Modeling Between Relatives

### Community 71 - "Navigation & Branding"
Cohesion: 0.25
Nodes (12): class-variance-authority@^0.7.1, Navigation(), NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList() (+4 more)

### Community 72 - "Root Layout & Providers"
Cohesion: 0.16
Nodes (11): next-themes@^0.4.6, sonner@^2.0.7, @vercel/speed-insights@^1.3.1, metadata, plusJakartaSans, RootLayout(), ReduxProvider(), TooltipProvider() (+3 more)

### Community 73 - "Public Header & Footer"
Cohesion: 0.29
Nodes (8): Footer(), HeaderClient(), HeaderServer(), HomeLayout(), getRoleFromToken, getUserFromToken, getUserFromUserId, IUserSession

### Community 74 - "Frontend Family Schemas"
Cohesion: 0.13
Nodes (14): BiographyContentSchema, FamilyDto, FamilyDtoSchema, FamilyMemberDtoSchema, IBiographyContent, IFamilyDto, IFamilyMemberDto, IRelationshipDto (+6 more)

### Community 75 - "Release Invariants"
Cohesion: 0.15
Nodes (3): BE 7 Mandatory Invariants (05), Two-Way FE↔BE Invariant Mapping Table, FE 7 Mandatory Invariants (05)

### Community 78 - "Family DTO Validators"
Cohesion: 0.26
Nodes (3): IFamilyDto, IFamilyMemberDto, IRelationshipDto

### Community 79 - "Frontend Response Factory"
Cohesion: 0.29
Nodes (9): CursorPaginatedOptions, ErrorOptions, PaginatedOptions, SuccessOptions, ErrorOptions, PaginatedOptions, SuccessOptions, ServiceError (+1 more)

### Community 80 - "Project Overview Docs"
Cohesion: 0.18
Nodes (6): Family Groups feature, Database Schema & Models, Family Group Management, Family Free Management project summary, Security Logging, Nhóm Gia Đình (Vietnamese feature doc)

### Community 81 - "Activity Log Design"
Cohesion: 0.24
Nodes (3): ACTION_TYPE Canonical Table (15-17 values), TARGET_TYPE Pure Entity Enum, Centralized labels.ts Label Mapping Table

### Community 82 - "Trash & Media Ownership"
Cohesion: 0.23
Nodes (3): FE Scope Fix (02), Known Gaps — 3 Bugs Invariants Do Not Catch, Trash Split Into Two Tabs (Tree + Media)

### Community 83 - "Jest Test Config"
Cohesion: 0.17
Nodes (12): jest, collectCoverageFrom, coverageDirectory, moduleFileExtensions, moduleNameMapper, rootDir, testEnvironment, testRegex (+4 more)

### Community 84 - "Proxy Middleware RBAC"
Cohesion: 0.23
Nodes (8): config, isPublicRoute(), proxy(), publicRoutes, refreshViaBackend(), roleRights, { apiRequest }, verifyViaBackend()

### Community 86 - "Relationships & Generations"
Cohesion: 0.20
Nodes (3): wouldCreateCycle(A, B) Cycle Guard, BE Scope Additions (03), derive.ts — computeGenerations + materializeRelationships

### Community 87 - "User Response Types"
Cohesion: 0.18
Nodes (8): AuthLogData, AuthLogListData, AuthLogListResponse, UserListData, UserListEntry, UserListResponse, UserPagination, UserProfileResponse

### Community 88 - "User Controller & Service"
Cohesion: 0.18
Nodes (3): AuthProviderData, UserController, UserService

### Community 89 - "Root Docs Overview"
Cohesion: 0.20
Nodes (7): Family-Tree Management System, Architecture Map (Interactive Module & ERD Explorer), Family Groups, Family-Tree Management System (Root README), In-App & Email Notifications, Pending Features / Technical Debt Roadmap, Swagger Docs Endpoint

### Community 90 - "Auth & Session Model"
Cohesion: 0.22
Nodes (10): Auth & Session model, Account (ERD model), AuthLog (ERD model), AuthProvider (ERD model), Session (ERD model), Register & Login Flow, Token Refresh Flow, Header injection (proxy → Server Components) (+2 more)

### Community 91 - "React Flow Tree Node"
Cohesion: 0.24
Nodes (8): @xyflow/react@^12.10.0, FamilyMemberNode(), FamilyMemberNodeProps, IFamilyMemberDto, IUpdateFamilyMemberDto, ResponseCreateFamilyMemberDto, ResponseUpdateFamilyMemberDto, @xyflow/react

### Community 92 - "Env Validation Rules"
Cohesion: 0.22
Nodes (5): Frontend EnvConfig (Zod-validated), EnvConfigService (Backend Env Management), Backend REST API Service (NestJS/Prisma/PostgreSQL), Proxy Header Injection (x-user-id, x-user-role, x-access-token), Token Lifecycle (HS256 access/refresh, httpOnly cookies)

### Community 93 - "Wireframe Build Plan"
Cohesion: 0.25
Nodes (4): Forgot-Password Three-Stage Flow, server-live.mjs Local Static Server (port 4322), Wireframe Role-Flow Rebuild Implementation Plan, wireframes/PLAN.md (Single Source for Removed Decisions)

### Community 94 - "Frontend NPM Scripts"
Cohesion: 0.22
Nodes (9): scripts, analyze, build, dev, lint, test, test:watch, typecheck (+1 more)

### Community 95 - "Frontend Architecture Docs"
Cohesion: 0.22
Nodes (4): FamilyMemberNode Custom React Flow Node, Standalone Frontend Service (Next.js App Router), React Flow + Dagre.js Tree Visualization, Vercel Independent Deployment

### Community 96 - "Active Infrastructure Map"
Cohesion: 0.32
Nodes (6): Active Backend Infrastructure, Backend NestJS Modules, Active Frontend Infrastructure, NestJS Guards (AtGuard, RolesGuard, GroupLeaderGuard), Prisma ORM singleton (PrismaPg adapter + pg.Pool), Client ↔ Backend Request Path

### Community 97 - "Backend Conventions Docs"
Cohesion: 0.25
Nodes (6): Backend Project Overview (NestJS family management), DTO & class-validator Validation, Exception Message Constants (src/common/messages), RBAC Decorators (@Roles, @Leader, @GetUser, @GetUserId), Gemini General Instructions (Style, Deps, TS 5.0), 3-Layer Guard Chain (AtGuard → RolesGuard → GroupLeaderGuard)

### Community 98 - "Backend ESLint Config"
Cohesion: 0.25
Nodes (6): @eslint/js@^9.18.0, globals@^16.0.0, typescript-eslint@^8.20.0, @eslint/js, globals, typescript-eslint

### Community 99 - "Tree Label Helpers"
Cohesion: 0.57
Nodes (7): BFSState, computeLabels(), determineLabel(), getChildren(), getParents(), getSpouse(), isOlder()

### Community 100 - "Response Envelope Contract"
Cohesion: 0.33
Nodes (5): ResponseFactory, ServiceError, Standardized API Response Envelope, Frontend ResponseFactory (src/lib/res/response.factory.ts), API Response Flow Doc

### Community 101 - "Concurrent Edit If-Match"
Cohesion: 0.33
Nodes (4): Concurrent Edit Experience (No Overwrite), Invite Link Flow (7-day expiry, no management), New User Journey — Two Branches Only, User Workflow After Refactor (06)

### Community 102 - "Role-First Wireframe Hub"
Cohesion: 0.29
Nodes (3): data-needs-perm / data-roles Permission Gating, assets/ui.js boot() Role Parsing, Frontend Routes (/, /auth, /group, /user/*, /admin/*)

### Community 103 - "Share Link Lifecycle"
Cohesion: 0.29
Nodes (4): dueOf() — compute share link expiry date, render() — share link table with status badges, stateOf() — link status active/expired/revoked, Shared invite link (7-day expiry)

### Community 104 - "Family Tree Sync Flow"
Cohesion: 0.47
Nodes (6): Family Tree Sync Flow, ActivityLog (ERD model), Family (ERD model), FamilyMember (ERD model), Relationship (ERD model), Activity Log gap

### Community 110 - "Frontend ESLint Config"
Cohesion: 0.33
Nodes (3): eslintConfig, eslint-config-next@16.1.1, eslint-config-next

### Community 111 - "Brand Logo Identity"
Cohesion: 0.67
Nodes (6): Family Genealogy Visual Metaphor (generations as canopy levels on a shared trunk), Family Tree Logo (primary brand mark), Brand Palette (pale yellow-green background, sage/olive-green glyph and type, dark brown trunk), Tagline "Save your memory", Tree Glyph (three green circular canopies on brown branching trunk), Wordmark "FAMILY TREE"

### Community 112 - "404 Illustration Asset"
Cohesion: 0.53
Nodes (6): Stylized Browser Window With Blue 404 Numeral, Decorative 3D Props (Ladder, Paper Plane, Scroll, Sprout), Role: 404 Not-Found Page Illustration Asset, 404 Not-Found Illustration (WTF!!! / NÓ KHÔNG TỒN TẠI!!!), Vietnamese Exclamation Caption WTF!!! / NÓ KHÔNG TỒN TẠI!!!, Red Warning Triangle And Exclamation Motifs

### Community 113 - "Target Type Enum"
Cohesion: 0.33
Nodes (6): TARGET_TYPE, ALBUM, EVENT_FAMILY, EVENT_SELF, FAMILY, USER

### Community 114 - "Activity Log UI Wireframe"
Cohesion: 0.33
Nodes (3): describe() — format activity entry with diff/cascade/snapshot, render() — paginated activity table, visible() — role-scoped activity filter

### Community 116 - "Scheduled Jobs Services"
Cohesion: 0.40
Nodes (5): CloudinaryService (File Upload), Backend Feature Modules (Auth, User, Family, GroupFamily, GroupMember, Invite, Events, Notifications, Albums, Blog, BlogMedia, HealthCheck), EventSchedulerService (Recurring Event Roll-Forward), TasksService (Expired Invite Token Cleanup), Recurring Events

### Community 118 - "E2E Upload Fixture"
Cohesion: 0.40
Nodes (5): Dark Red/Orange Flame Visual Theme, Japanese Title Inscription (鬼滅の刃 / Demon Slayer), JPEG Binary Payload (multipart file body), 1099451.jpg Test Fixture Image (Demon Slayer Rengoku Flame Wallpaper), E2E Image Upload Test Fixture Asset

### Community 119 - "Vitest Config"
Cohesion: 0.40
Nodes (4): @vitejs/plugin-react@^6.0.5, vitest@^4.1.10, @vitejs/plugin-react, vitest

### Community 121 - "Auth Providers Enum"
Cohesion: 0.40
Nodes (5): ILoginInfoAccountDto, PROVIDERS, GITHUB, GOOGLE, USER

### Community 122 - "Nest CLI Config"
Cohesion: 0.50
Nodes (3): collection, $schema, sourceRoot

### Community 124 - "React Version Overrides"
Cohesion: 0.50
Nodes (4): react, react-dom, pnpm, overrides

### Community 125 - "Backend Build TSConfig"
Cohesion: 0.50
Nodes (3): exclude, extends, ./tsconfig.json

### Community 126 - "Vercel Deploy Config"
Cohesion: 0.50
Nodes (3): builds, routes, version

### Community 127 - "User Role Enum"
Cohesion: 0.50
Nodes (4): IUserType, USER_ROLE, ADMIN, USER

### Community 128 - "Action Type Enum"
Cohesion: 0.50
Nodes (4): ACTION_TYPE, DELETE, NEW, UPDATE

### Community 132 - "Unknown Avatar Asset"
Cohesion: 0.67
Nodes (3): Generic Person Silhouette Glyph, Missing-Avatar Fallback Pattern, Unknown Avatar Placeholder (unknow.webp)

### Community 135 - "JSON Export Wireframe"
Cohesion: 0.67
Nodes (3): JSON Export with scope options, size() — estimate export size from scope checkboxes, wireChecks() — bind checkbox toggle handlers

## Ambiguous Edges - Review These
- `User (ERD model)` → `Verification (ERD model)`  [AMBIGUOUS]
  docs/architecture_map.html · relation: conceptually_related_to
- `User` → `Verification`  [AMBIGUOUS]
  graphs/family-mamangement-system-erd.drawio.png · relation: references
- `Create group` → `Group member`  [AMBIGUOUS]
  graphs/family-mamangement-system-flow-general.drawio.png · relation: implements

## Knowledge Gaps
- **151 isolated node(s):** `BAD_REQUEST`, `CONFLICT`, `CREATED_FAILED`, `PERMISSION`, `UNAUTHORIZED` (+146 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 872 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **51 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@nestjs/common` connect `App Root & Prisma Module` to `Prisma Service Core`, `Auth API & Response Messages`, `Group Family DTOs`, `RBAC Decorators & Recurrence`, `File Type Validator`, `Backend Package Manifest`, `Cloudinary & Env Services`, `Guards & Exception Filter`, `Backend Dependencies`, `Invite Service & DTOs`, `API Envelope & Exceptions`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **What connects `BAD_REQUEST`, `CONFLICT`, `CREATED_FAILED` to the rest of the system?**
  _151 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Prisma Service Core` be split into smaller, more focused modules?**
  _Cohesion score 0.0509020618556701 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `RBAC Decorators & Recurrence` to `Prisma Service Core`, `App Root & Prisma Module`, `Auth API & Response Messages`, `Group Family DTOs`, `Prisma Error Mapping`, `Backend Package Manifest`, `Cloudinary & Env Services`, `Guards & Exception Filter`, `Backend Dependencies`, `User Response Types`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `App Root & Prisma Module` be split into smaller, more focused modules?**
  _Cohesion score 0.039417693169092945 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `User (ERD model)` and `Verification (ERD model)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `User` and `Verification`?**
  _Edge tagged AMBIGUOUS (relation: references) - confidence is low._