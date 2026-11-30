/* ==========================================================================
   docs/wireframe/assets/ui.js
   --------------------------------------------------------------------------
   WF.* — hạ tầng tĩnh cho bộ wireframe. Không framework, không fetch, không
   build. Chạy được khi mở trực tiếp bằng file://.

   Cung cấp:
     - icon sprite (SVG <symbol>) — không tải tài nguyên ngoài
     - mountShell()      dựng topbar + sidebar + bottom nav quanh #wf-main-content
     - can() / getRole() / setRole() / applyPerm() — ẩn nút theo vai trò
     - wireTabs / wireDialogs / wireDropdowns / wireForms / wireCopy /
       wireSwitches / wireSidebar / wirePreview / wireTreeInteractions / wireTheme
     - toast(), ready(), qs(), qsa(), esc()
   ========================================================================== */
(function (global) {
  "use strict";

  /* ===== 1. Icon sprite =================================================== */
  var ICONS = {
    tree: '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v4M5 17v-3h14v3M12 11v3"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    "user-plus": '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 12-5M18 8v6M15 11h6"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    images: '<rect x="7" y="3" width="14" height="14" rx="2"/><path d="M3 7v12a2 2 0 0 0 2 2h12"/><circle cx="12" cy="8" r="1.5"/><path d="m19 13-4-4-6 6"/>',
    "image-plus": '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21M15 5v6M12 8h6"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    "calendar-plus": '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M12 14v4M10 16h4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21h-4v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-2.8-2.8.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3v-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2.8-2.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V3h4v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 2.8 2.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1H21v4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    "chevron-right": '<path d="m9 6 6 6-6 6"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevron-left": '<path d="m15 6-6 6 6 6"/>',
    "arrow-right": '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    "arrow-left": '<path d="M20 12H4m6 6-6-6 6-6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    "check-circle": '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    alert: '<path d="M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6A2 2 0 0 0 22 18L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    upload: '<path d="M12 16V4m0 0 4 4m-4-4L8 8"/><path d="M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.1 0l2-2A5 5 0 0 0 12 4l-1 1"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20l1-1"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    "eye-off": '<path d="m3 3 18 18M10.6 5.2A9.9 9.9 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.3 3.2M6.3 6.3C3.6 8.1 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 4.1-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    pin: '<path d="M12 17v5M9 3h6l-1 6 3 3H7l3-3-1-6Z"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8Z"/>',
    sparkles: '<path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
    "shield-check": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4M12 17h.01"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    camera: '<path d="M3 8h4l2-3h6l2 3h4v11H3Z"/><circle cx="12" cy="13" r="3.5"/>',
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    save: '<path d="M5 3h12l4 4v14H3V3h2Z"/><path d="M7 3v6h10V3M7 21v-8h10v8"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    "zoom-in": '<circle cx="10" cy="10" r="7"/><path d="m20 20-5-5M10 7v6M7 10h6"/>',
    "zoom-out": '<circle cx="10" cy="10" r="7"/><path d="m20 20-5-5M7 10h6"/>',
    maximize: '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
    tag: '<path d="M3 3h8l10 10-8 8L3 11Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M3 13h18M12 9v12M12 9C9 9 7 8 7 6a2.5 2.5 0 0 1 5 0c0 2 0 3 0 3Zm0 0c3 0 5-1 5-3a2.5 2.5 0 0 0-5 0c0 2 0 3 0 3Z"/>',
    hourglass: '<path d="M6 2h12M6 22h12M6 2c0 5 6 6 6 10 0-4 6-5 6-10M6 22c0-5 6-6 6-10 0 4 6 5 6 10"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9 2 2-2 2 1 1-2 2-1-1-2 2"/>',
    book: '<path d="M4 4h9a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4Z"/><path d="M20 4h-1a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h1Z"/>',
    "file-text": '<path d="M6 2h8l4 4v16H6Z"/><path d="M14 2v5h4M9 12h6M9 16h6"/>',
    "map": '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z"/><path d="M9 3v15M15 6v15"/>',
    "git-branch": '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 7v10M18 10a6 6 0 0 1-6-6"/>',
    "sliders": '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h10M18 18h2"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>'
  };

  function mountSprite() {
    if (document.getElementById("wf-icon-sprite")) return;
    var html = '<svg id="wf-icon-sprite" xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">';
    Object.keys(ICONS).forEach(function (k) {
      html += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + ICONS[k] + "</symbol>";
    });
    html += "</svg>";
    document.body.insertAdjacentHTML("afterbegin", html);
  }

  /* ===== 2. Tiện ích ====================================================== */
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function icon(name, cls) {
    return '<svg class="ico ' + (cls || "") + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }
  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (e) { return null; }
    return value;
  }
  function toast(title, desc, type) {
    var box = qs(".toaster");
    if (!box) {
      box = document.createElement("div");
      box.className = "toaster";
      document.body.appendChild(box);
    }
    var el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("data-type", type || "success");
    el.innerHTML = icon(type === "error" ? "alert" : type === "warning" ? "info" : "check-circle") +
      '<div><div class="toast-title">' + esc(title) + "</div>" +
      (desc ? '<div class="toast-desc">' + esc(desc) + "</div>" : "") + "</div>";
    box.appendChild(el);
    setTimeout(function () {
      el.style.transition = "opacity .2s ease, transform .2s ease";
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }, 3200);
  }

  /* ===== 3. Vai trò & phân quyền ========================================= */
  var ROLES = ["owner", "editor", "viewer", "guest", "anon"];
  var ROLE_LABEL = {
    owner: "Chủ nhóm", editor: "Biên tập viên", viewer: "Người xem",
    guest: "Khách (link chia sẻ)", anon: "Chưa đăng nhập"
  };
  var PERM = {
    owner: ["tree.edit", "tree.layout", "member.edit", "member.delete", "activity.view", "trash.restore", "trash.purge", "media.upload", "media.deleteOwn", "album.edit", "event.edit", "share.manage", "invite.create", "profile.manage", "transfer", "import.export"],
    editor: ["tree.edit", "tree.layout", "member.edit", "member.delete", "activity.view", "trash.restore", "media.upload", "media.deleteOwn", "album.edit", "event.edit", "profile.manage", "import.export"],
    viewer: ["media.upload", "media.deleteOwn", "album.edit", "event.edit", "profile.manage"],
    guest: [],
    anon: []
  };
  var role = "owner";

  function getRole() { return role; }
  function setRole(next, persist) {
    if (ROLES.indexOf(next) === -1) return;
    role = next;
    if (persist !== false) store("wf:role", next);
    applyPerm();
    qsa("[data-role-select]").forEach(function (el) { el.value = next; });
  }
  function can(key) { return role === "owner" ? true : (PERM[role] || []).indexOf(key) !== -1; }
  function applyPerm() {
    qsa("[data-perm]").forEach(function (el) {
      var keys = (el.getAttribute("data-perm") || "").split(/\s+/).filter(Boolean);
      var ok = keys.every(can);
      el.style.display = ok ? "" : "none";
    });
    qsa("[data-role-label]").forEach(function (el) { el.textContent = ROLE_LABEL[role]; });
  }

  function mountRolePill() {
    if (qs(".role-pill")) return;
    var pill = document.createElement("div");
    pill.className = "role-pill";
    pill.innerHTML = '<span class="muted">Vai trò</span>' +
      '<select class="select" data-role-select aria-label="Xem giao diện theo vai trò">' +
      ROLES.map(function (r) { return '<option value="' + r + '">' + esc(ROLE_LABEL[r]) + "</option>"; }).join("") +
      "</select>";
    document.body.appendChild(pill);
    pill.querySelector("select").addEventListener("change", function (e) { setRole(e.target.value); });
    pill.querySelector("select").value = role;
  }

  /* ===== 4. App shell ===================================================== */
  var NAV = [
    { label: "Gia phả", items: [
      { label: "Cây gia phả", icon: "tree", href: "group-tree.html", key: "tree", count: "12" },
      { label: "Thành viên & quan hệ", icon: "users", href: "member-form.html", key: "member-form" }
    ] },
    { label: "Kho lưu trữ", items: [
      { label: "Ảnh & album", icon: "images", href: "albums.html", key: "albums", count: "3" },
      { label: "Sự kiện", icon: "calendar", href: "events.html", key: "events", count: "2" },
      { label: "Thùng rác", icon: "trash", href: "trash.html", key: "trash" }
    ] },
    { label: "Quản trị", items: [
      { label: "Lịch sử thay đổi", icon: "clock", href: "activity.html", key: "activity" },
      { label: "Chia sẻ & link mời", icon: "share", href: "share.html", key: "share" },
      { label: "Hồ sơ cá nhân", icon: "user", href: "profile.html", key: "profile" }
    ] }
  ];
  var BOTTOM_NAV = [
    { label: "Cây", icon: "tree", href: "group-tree.html", key: "tree" },
    { label: "Ảnh", icon: "images", href: "albums.html", key: "albums" },
    { label: "Sự kiện", icon: "calendar", href: "events.html", key: "events" },
    { label: "Chia sẻ", icon: "share", href: "share.html", key: "share" },
    { label: "Hồ sơ", icon: "user", href: "profile.html", key: "profile" }
  ];

  function topbarHtml(title, screen) {
    return '<header class="wf-topbar">' +
      '<div class="wf-topbar-brand">' +
        '<button class="icon-btn" data-sidebar-toggle aria-label="Mở/đóng thanh điều hướng">' + icon("menu") + "</button>" +
        '<span class="wf-brand-mark">' + icon("tree") + "</span>" +
        '<span class="wf-brand-name">Gia phả</span>' +
      "</div>" +
      '<span class="sep-v"></span>' +
      '<div class="crumbs hide-collapse"><span>Nhà họ Nguyễn – Trần</span>' + icon("chevron-right") + "<strong>" + esc(title) + "</strong></div>" +
      '<div class="ml-auto flex items-center gap-2">' +
        '<div class="wf-topbar-search"><div class="input-icon">' + icon("search") +
          '<input class="input" type="search" placeholder="Tìm thành viên, album, sự kiện…" aria-label="Tìm kiếm toàn cục" data-global-search />' +
        "</div></div>" +
        '<button class="icon-btn" data-theme-toggle aria-label="Đổi giao diện sáng/tối">' + icon("sun") + "</button>" +
        '<div class="dropdown"><button class="icon-btn" data-dropdown-toggle aria-label="Thông báo">' + icon("bell") + '<span class="wf-notif-dot"></span></button>' +
          '<div class="dropdown-content">' +
            '<div class="dropdown-label">Thông báo</div>' +
            '<div class="dropdown-item">' + icon("calendar") + " Sinh nhật bà Nguyễn Thị Lan · 02/12</div>" +
            '<div class="dropdown-item">' + icon("user-plus") + " Trần Văn Bình vừa tham gia nhóm</div>" +
            '<div class="dropdown-separator"></div>' +
            '<div class="dropdown-item">' + icon("check") + " Đánh dấu đã đọc tất cả</div>" +
          "</div></div>" +
        '<div class="dropdown"><button class="wf-avatar-btn" data-dropdown-toggle aria-label="Tài khoản"><span class="avatar" data-size="sm" data-color="1">N</span></button>' +
          '<div class="dropdown-content">' +
            '<div class="dropdown-label">Nguyễn Văn An · <span data-role-label>Chủ nhóm</span></div>' +
            '<a class="dropdown-item" href="profile.html">' + icon("user") + " Hồ sơ cá nhân</a>" +
            '<a class="dropdown-item" href="share.html">' + icon("share") + " Chia sẻ & link mời</a>" +
            '<div class="dropdown-separator"></div>' +
            '<a class="dropdown-item" href="index.html">' + icon("grid") + " Danh mục wireframe</a>" +
            '<a class="dropdown-item" href="landing.html">' + icon("logout") + " Đăng xuất</a>" +
          "</div></div>" +
      "</div>" +
    "</header>";
  }

  function sidebarHtml(screen) {
    var groups = NAV.map(function (g) {
      return '<div class="wf-sidebar-group"><div class="wf-sidebar-label hide-collapse">' + esc(g.label) + "</div>" +
        g.items.map(function (it) {
          return '<a class="wf-nav-item" data-active="' + (it.key === screen) + '" href="' + it.href + '" title="' + esc(it.label) + '">' +
            icon(it.icon) + '<span class="hide-collapse">' + esc(it.label) + "</span>" +
            (it.count ? '<span class="nav-count hide-collapse">' + it.count + "</span>" : "") + "</a>";
        }).join("") + "</div>";
    }).join("");
    return '<div class="wf-sidebar-scrim" data-sidebar-close></div>' +
      '<aside class="wf-sidebar" id="wf-sidebar">' +
        '<div class="wf-group-switch hide-collapse"><span class="avatar" data-shape="square" data-color="1">N</span>' +
          '<div class="min-w-0 flex-1"><div class="text-sm font-semibold truncate">Nhà họ Nguyễn – Trần</div>' +
          '<div class="text-xs muted">12 thành viên</div><div class="text-xs muted">4 thế hệ</div></div>' +
          icon("chevron-down") + "</div>" +
        '<nav class="flex-1">' + groups + "</nav>" +
        '<div class="wf-sidebar-foot">' +
          '<a class="wf-nav-item hide-collapse" href="index.html">' + icon("grid") + " Danh mục wireframe</a>" +
          '<a class="wf-nav-item hide-collapse" href="landing.html">' + icon("home") + " Về trang chủ</a>" +
        "</div>" +
      "</aside>";
  }

  function bottomNavHtml(screen) {
    return '<nav class="wf-bottomnav" aria-label="Điều hướng chính">' +
      BOTTOM_NAV.map(function (it) {
        return '<a class="wf-bottomnav-item" data-active="' + (it.key === screen) + '" href="' + it.href + '">' + icon(it.icon) + "<span>" + esc(it.label) + "</span></a>";
      }).join("") + "</nav>";
  }

  function mountShell() {
    if (document.body.getAttribute("data-shell") !== "app") return;
    var content = document.getElementById("wf-main-content");
    if (!content) return;
    var title = document.body.getAttribute("data-title") || "Gia phả";
    var screen = document.body.getAttribute("data-screen") || "";
    var shell = document.createElement("div");
    shell.className = "wf-shell";
    shell.innerHTML = topbarHtml(title, screen) +
      '<div class="wf-body">' + sidebarHtml(screen) +
        '<div class="wf-main-wrap"><main class="wf-main" id="wf-main"></main></div>' +
      "</div>" + bottomNavHtml(screen);
    document.body.insertBefore(shell, document.body.firstChild);
    qs("#wf-main").appendChild(content);
    content.classList.add("wf-page");
    if (screen === "tree") qs("#wf-main").setAttribute("data-bleed", "false");
    mountRolePill();
  }

  /* ===== 5. Wiring ======================================================== */
  function wireTheme() {
    var saved = store("wf:theme");
    if (saved === "dark") document.documentElement.classList.add("dark");
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-theme-toggle]");
      if (!btn) return;
      var dark = document.documentElement.classList.toggle("dark");
      store("wf:theme", dark ? "dark" : "light");
      btn.innerHTML = icon(dark ? "moon" : "sun");
      btn.setAttribute("aria-label", dark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối");
    });
    qsa("[data-theme-toggle]").forEach(function (b) {
      b.innerHTML = icon(document.documentElement.classList.contains("dark") ? "moon" : "sun");
    });
  }

  function wireTabs() {
    qsa("[data-tabs]").forEach(function (root) {
      var triggers = qsa("[data-tab]", root);
      var panels = qsa("[data-panel]", root);
      function activate(value) {
        triggers.forEach(function (t) { t.setAttribute("data-state", t.getAttribute("data-tab") === value ? "active" : "inactive"); });
        panels.forEach(function (p) { p.setAttribute("data-state", p.getAttribute("data-panel") === value ? "active" : "inactive"); });
      }
      triggers.forEach(function (t) { t.addEventListener("click", function () { activate(t.getAttribute("data-tab")); }); });
      var def = root.getAttribute("data-tab-default") || (triggers[0] && triggers[0].getAttribute("data-tab"));
      if (def) activate(def);
      root._wfActivate = activate;
    });
    // Chuyển bước từ một nút bất kỳ (vd. "Gửi link" -> panel "Đã gửi").
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-goto-tab]");
      if (!t) return;
      var root = t.closest("[data-tabs]");
      if (!root || !root._wfActivate) return;
      root._wfActivate(t.getAttribute("data-goto-tab"));
      var head = root.querySelector(".tabs-list");
      if (head && head.scrollIntoView) head.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function closeDialog(id) {
    qsa('[data-dialog="' + id + '"]').forEach(function (el) { el.setAttribute("data-open", "false"); });
  }
  function openDialog(id) {
    // Không đóng layer khác: dialog xác nhận có thể mở đè lên Sheet đang mở.
    // Thứ tự DOM quyết định lớp trên cùng (dialog khai báo sau sheet).
    qsa('[data-dialog="' + id + '"]').forEach(function (el) { el.setAttribute("data-open", "true"); });
  }
  function wireDialogs() {
    document.addEventListener("click", function (e) {
      var opener = e.target.closest("[data-dialog-open]");
      if (opener) { openDialog(opener.getAttribute("data-dialog-open")); return; }
      if (e.target.closest("[data-dialog-close]")) {
        var layer = e.target.closest("[data-dialog]");
        if (layer) closeDialog(layer.getAttribute("data-dialog"));
        return;
      }
      if (e.target.matches && e.target.matches(".overlay[data-dialog], .sheet-overlay[data-dialog]")) {
        closeDialog(e.target.getAttribute("data-dialog"));
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") qsa('[data-dialog][data-open="true"]').forEach(function (el) { closeDialog(el.getAttribute("data-dialog")); });
    });
  }

  function wireDropdowns() {
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-dropdown-toggle]");
      qsa(".dropdown").forEach(function (d) {
        if (t && d.contains(t)) d.setAttribute("data-open", d.getAttribute("data-open") === "true" ? "false" : "true");
        else if (!e.target.closest(".dropdown")) d.setAttribute("data-open", "false");
      });
    });
  }

  function wireForms() {
    qsa("form[data-wireframe-form]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var go = form.getAttribute("data-goto");
        if (go) { window.location.href = go; return; }
        var ok = form.getAttribute("data-toast-title");
        toast(ok || "Đã ghi nhận thay đổi", form.getAttribute("data-toast-desc") || "Đây là bản minh hoạ tĩnh, dữ liệu không được gửi đi.", "success");
      });
    });
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-toast]");
      if (!t || t.hasAttribute("data-dialog-open")) return;
      toast(t.getAttribute("data-toast") || "Thao tác đã được ghi nhận", t.getAttribute("data-toast-desc") || "", t.getAttribute("data-toast-type") || "success");
    });
    qsa("[data-global-search]").forEach(function (input) {
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && input.value.trim()) {
          toast("Tìm kiếm toàn cục", 'Kết quả cho “' + input.value.trim() + '” sẽ hiện ở đây trong bản triển khai thật.', "success");
        }
      });
    });
  }

  function wireCopy() {
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-copy]");
      if (!t) return;
      var text = t.getAttribute("data-copy");
      if (!text) {
        var src = qs("[data-copy-source]");
        text = src ? (src.value || src.textContent) : "";
      }
      function done(ok) {
        toast(ok ? "Đã sao chép" : "Không sao chép được", ok ? text : "Hãy chọn và copy thủ công.", ok ? "success" : "error");
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { legacy(); });
      } else legacy();
      function legacy() {
        var ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        document.body.removeChild(ta); done(ok);
      }
    });
  }

  function wireToggles() {
    document.addEventListener("click", function (e) {
      var sw = e.target.closest("[data-switch], .checkbox[data-toggle], .radio[data-toggle]");
      if (!sw) return;
      if (sw.classList.contains("radio")) {
        qsa('.radio[data-toggle][data-group="' + sw.getAttribute("data-group") + '"]').forEach(function (r) { r.setAttribute("data-checked", "false"); });
        sw.setAttribute("data-checked", "true");
      } else {
        sw.setAttribute("data-checked", sw.getAttribute("data-checked") === "true" ? "false" : "true");
      }
    });
    qsa("[data-password-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var input = qs(btn.getAttribute("data-password-toggle"));
        if (!input) return;
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.innerHTML = icon(show ? "eye-off" : "eye");
        btn.setAttribute("aria-label", show ? "Ẩn mật khẩu" : "Hiện mật khẩu");
      });
    });
  }

  function wireSidebar() {
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-sidebar-close]")) {
        var sb = qs("#wf-sidebar");
        if (sb) sb.setAttribute("data-mobile-open", "false");
        var scrim = qs(".wf-sidebar-scrim");
        if (scrim) scrim.setAttribute("data-open", "false");
        return;
      }
      var t = e.target.closest("[data-sidebar-toggle]");
      if (!t) return;
      var sb = qs("#wf-sidebar");
      if (!sb) return;
      if (window.innerWidth <= 900) {
        var open = sb.getAttribute("data-mobile-open") === "true";
        sb.setAttribute("data-mobile-open", open ? "false" : "true");
        var scrim = qs(".wf-sidebar-scrim");
        if (scrim) scrim.setAttribute("data-open", open ? "false" : "true");
      } else {
        sb.setAttribute("data-collapsed", sb.getAttribute("data-collapsed") === "true" ? "false" : "true");
      }
    });
    qsa(".wf-sidebar .wf-nav-item").forEach(function (a) {
      a.addEventListener("click", function () {
        var sb = qs("#wf-sidebar");
        if (sb) sb.setAttribute("data-mobile-open", "false");
      });
    });
  }

  function wirePreview() {
    qsa("[data-preview-input]").forEach(function (input) {
      var update = function () {
        var out = qs("[data-preview-output]");
        if (!out) return;
        var val = input.value.trim();
        out.textContent = (out.getAttribute("data-preview-prefix") || "") +
          (val || out.getAttribute("data-preview-empty") || "…") +
          (out.getAttribute("data-preview-suffix") || "");
      };
      input.addEventListener("input", update);
      update();
    });
  }

  /* ===== 5b. Cây gia phả: bấm node / đường quan hệ ======================== */
  function setText(sel, value, root) {
    var el = qs(sel, root);
    if (el) el.textContent = value || "";
  }
  function fillNodeSheet(node) {
    var sheet = qs('.sheet[data-dialog="sheet-node"]');
    if (!sheet) return;
    var attr = function (k) { return node.getAttribute("data-" + k) || ""; };
    var avatar = qs("[data-node-avatar]", sheet);
    if (avatar) {
      avatar.textContent = attr("avatar");
      avatar.setAttribute("data-color", attr("color") || "1");
    }
    setText("[data-node-name]", attr("name"), sheet);
    setText("[data-node-meta]", attr("meta"), sheet);
    setText("[data-node-role]", attr("role"), sheet);
    setText("[data-node-rel]", attr("rel"), sheet);
    qsa(".tree-node[data-selected]").forEach(function (n) { n.removeAttribute("data-selected"); });
    node.setAttribute("data-selected", "true");
  }
  function fillEdgeDialog(edge) {
    var dlg = qs('.dialog[data-dialog="dlg-edge"]');
    if (!dlg) return;
    var attr = function (k) { return edge.getAttribute("data-" + k) || ""; };
    setText("[data-edge-label]", attr("label"), dlg);
    var readOnly = !can("tree.edit");
    var title = qs(".dialog-title", dlg);
    if (title) title.textContent = readOnly ? "Quan hệ" : "Sửa quan hệ";
    var type = qs("#edge-type", dlg);
    if (type) { type.value = attr("type") || "Khác"; type.disabled = readOnly; }
    var note = qs("#edge-note", dlg);
    if (note) { note.value = attr("note"); note.disabled = readOnly; }
    qsa(".tree-edge[data-active]").forEach(function (g) { g.removeAttribute("data-active"); });
    edge.setAttribute("data-active", "true");
  }
  function activateTreeTarget(t) {
    if (t.hasAttribute("data-node")) { fillNodeSheet(t); openDialog("sheet-node"); }
    else { fillEdgeDialog(t); openDialog("dlg-edge"); }
  }
  function wireTreeInteractions() {
    if (!qs(".tree-canvas")) return;
    document.addEventListener("click", function (e) {
      if (!e.target || !e.target.closest) return;
      var t = e.target.closest("[data-node], [data-edge]");
      if (t) activateTreeTarget(t);
    });
    // Node / đường quan hệ focus được bằng bàn phím: Enter hoặc Space để mở.
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var t = e.target;
      if (!t || !t.closest) return;
      var target = t.closest("[data-node], [data-edge]");
      if (!target) return;
      e.preventDefault();
      activateTreeTarget(target);
    });
  }

  /* ===== 6. Khởi tạo ====================================================== */
  var mounted = false;
  function ready(cb) {
    if (mounted) { cb(); return; }
    document.addEventListener("DOMContentLoaded", cb);
  }
  function init() {
    // Tránh request favicon.ico 404 khi mở bằng file:// hoặc static server tối giản.
    if (!qs('link[rel="icon"]')) {
      var fav = document.createElement("link");
      fav.rel = "icon";
      fav.href = "data:,";
      document.head.appendChild(fav);
    }
    mountSprite();
    var urlRole = new URLSearchParams(window.location.search).get("role");
    var savedRole = store("wf:role");
    role = ROLES.indexOf(urlRole) !== -1 ? urlRole : (ROLES.indexOf(savedRole) !== -1 ? savedRole : "owner");
    if (urlRole) store("wf:role", role);
    mountShell();
    wireTheme();
    wireTabs();
    wireDialogs();
    wireDropdowns();
    wireForms();
    wireCopy();
    wireToggles();
    wireSidebar();
    wirePreview();
    wireTreeInteractions();
    applyPerm();
    mounted = true;
    document.body.setAttribute("data-wf-ready", "true");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  global.WF = {
    qs: qs, qsa: qsa, esc: esc, icon: icon, toast: toast, ready: ready,
    getRole: getRole, setRole: setRole, can: can, applyPerm: applyPerm,
    openDialog: openDialog, closeDialog: closeDialog, ROLE_LABEL: ROLE_LABEL,
    ICONS: ICONS
  };
})(window);
