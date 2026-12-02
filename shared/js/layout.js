// shared/js/layout.js
let HIVAI_CONFIG = {
  brandName: "HIVAI MARKET",
  contacts: {
    whatsapp: "",
    telegramCs: ""
  }
};

try {
  const cfgMod = await import("./config.js");
  if (cfgMod?.HIVAI_CONFIG) {
    HIVAI_CONFIG = { ...HIVAI_CONFIG, ...cfgMod.HIVAI_CONFIG };
  }
} catch (err) {
  console.warn("Layout config fallback:", err);
}

function getRootPrefix() {
  const path = window.location.pathname;
  const idx = path.indexOf("/pages/");
  if (idx !== -1) {
    const afterPages = path.slice(idx + "/pages/".length);
    const segments = afterPages.split("/").filter(Boolean);
    return "../".repeat(Math.max(segments.length, 1));
  }
  return "./";
}

export function renderLayout(activeKey = "beranda") {
  const root = getRootPrefix();

    const sidebarMenus = [
    { key: "beranda", label: "Beranda", href: `${root}index.html` },
    { key: "jual-akun", label: "Jual Akun", href: `${root}pages/jual-akun/index.html` },
    { key: "kalkulator-harga", label: "Kalkulator Akun", href: `${root}pages/kalkulator-harga/index.html` },
    {
      key: "cek-akun-ml",
      label: "Cek Akun ML",
      sub: "Nickname, region, umur",
      href: `${root}pages/cek-akun-ml/index.html`
    },
    {
      key: "cek-skin",
      label: "Cek Skin",
      sub: "Liat full skin dari ID",
      href: `${root}pages/cek-skin/index.html`
    },
    { key: "riwayat-terjual", label: "Riwayat Terjual", href: `${root}pages/riwayat-terjual/index.html` },
    {
      key: "artikel-tips",
      label: "Artikel",
      sub: "Tips & panduan",
      href: `${root}pages/artikel-tips/index.html`
    },
    { key: "favorit-akun", label: "Favorit", href: `${root}pages/favorit-akun/index.html` },
    {
      key: "rekber",
      label: "Rekber",
      sub: "Layanan rekber resmi",
      href: `${root}pages/rekber/index.html`
    },
    { key: "cek-mafia", label: "Cek Mafia", href: `${root}pages/cek-mafia/index.html` },
    { key: "cek-kasus", label: "Cek Kasus Akun", href: `${root}pages/cek-kasus/index.html` }
  ];


  // 5 slot bottom navbar (kanan bawah Joki)
  const bottomMenus = [
    { key: "beranda", label: "Beranda", href: `${root}index.html`, icon: "⌂" },
    { key: "cari", label: "Cari", href: `${root}pages/cari/index.html`, icon: "⌕" },
    { key: "toko-produk", label: "Toko", href: `${root}pages/toko-produk/index.html`, icon: "◈", center: true },
    { key: "riwayat-terjual", label: "Riwayat", href: `${root}pages/riwayat-terjual/index.html`, icon: "◷" },
        { key: "joki", label: "Suntik Akun", href: `${root}pages/joki/index.html`, icon: "💉" }


  document.getElementById("hvTopHeader")?.remove();
  document.getElementById("hvDrawerBackdrop")?.remove();
  document.getElementById("hvBottomNav")?.remove();

    const header = document.createElement("header");
  header.id = "hvTopHeader";
  header.className = "hv-header";
  header.innerHTML = `
    <div class="hv-header-inner">
      <button type="button" id="hvHamburgerBtn" class="hv-hamburger" aria-label="Buka Menu">☰</button>
      <a href="${root}index.html" class="hv-brand-wrap">
        <span class="hv-brand-title">${HIVAI_CONFIG.brandName || "HIVAI MARKET"}</span>
      </a>
      <a href="${root}index.html" class="hv-header-logo-link" aria-label="Logo Hivai Market">
        <img
          src="${root}1795587686261.jpg"
          alt="Logo Hivai Market"
          class="hv-header-logo"
        />
      </a>
    </div>
  `;



  const drawerBackdrop = document.createElement("div");
  drawerBackdrop.id = "hvDrawerBackdrop";
  drawerBackdrop.className = "hv-drawer-backdrop";
  drawerBackdrop.innerHTML = `
    <aside class="hv-drawer" aria-label="Menu Navigasi">
      <div class="hv-drawer-head">
        <strong>${HIVAI_CONFIG.brandName || "HIVAI MARKET"}</strong>
        <button type="button" id="hvCloseDrawerBtn" class="hv-close-btn" aria-label="Tutup Menu">✕</button>
      </div>
      <nav class="hv-drawer-list">
        ${sidebarMenus.map(m => `
          <a href="${m.href}" class="hv-drawer-link ${activeKey === m.key ? "active" : ""}">
            <span class="hv-drawer-title">${m.label}</span>
            ${m.sub ? `<span class="hv-drawer-sub">${m.sub}</span>` : ""}
          </a>
        `).join("")}
      </nav>
    </aside>
  `;

  const bottomNav = document.createElement("nav");
  bottomNav.id = "hvBottomNav";
  bottomNav.className = "hv-bottom-nav";
  bottomNav.setAttribute("aria-label", "Navigasi Bawah");
  bottomNav.innerHTML = bottomMenus.map(b => `
    <a
      href="${b.href}"
      class="hv-bottom-item ${b.center ? "is-center" : ""} ${activeKey === b.key ? "active" : ""}"
    >
      <span class="hv-bottom-icon">${b.icon}</span>
      <span class="hv-bottom-label">${b.label}</span>
    </a>
  `).join("");

  document.body.prepend(header);
  document.body.appendChild(drawerBackdrop);
  document.body.appendChild(bottomNav);

  const openDrawer = () => drawerBackdrop.classList.add("open");
  const closeDrawer = () => drawerBackdrop.classList.remove("open");

  document.getElementById("hvHamburgerBtn")?.addEventListener("click", openDrawer);
  document.getElementById("hvCloseDrawerBtn")?.addEventListener("click", closeDrawer);

  drawerBackdrop.addEventListener("click", (e) => {
    if (e.target === drawerBackdrop) closeDrawer();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("hvTopHeader")) renderLayout("beranda");
  });
} else if (!document.getElementById("hvTopHeader")) {
  renderLayout("beranda");
}
