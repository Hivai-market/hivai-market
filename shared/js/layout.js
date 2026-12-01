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

  // Daftar menu sidebar (Top Up sudah dihapus)
  const sidebarMenus = [
    { key: "beranda", label: "Beranda", href: `${root}index.html` },
    { key: "toko-produk", label: "Toko Produk", href: `${root}pages/toko-produk/index.html` },
    { key: "cari", label: "Cari Akun", href: `${root}pages/cari/index.html` },
    { key: "joki", label: "Joki", href: `${root}pages/joki/index.html` },
    { key: "jual-akun", label: "Jual Akun & Cek Skin CS Tele", href: `${root}pages/jual-akun/index.html` },
    { key: "kalkulator-harga", label: "Kalkulator Estimasi Harga", href: `${root}pages/kalkulator-harga/index.html` },
    { key: "cek-akun-ml", label: "Cek Akun ML", href: `${root}pages/cek-akun-ml/index.html` },
    { key: "cek-skin", label: "Cek Skin", href: `${root}pages/cek-skin/index.html` },
    { key: "riwayat-terjual", label: "Riwayat Terjual", href: `${root}pages/riwayat-terjual/index.html` },
    { key: "artikel-tips", label: "Artikel & Tips", href: `${root}pages/artikel-tips/index.html` },
    { key: "favorit-akun", label: "Favorit Akun", href: `${root}pages/favorit-akun/index.html` },
    { key: "rekber", label: "Rekber Fee 2K", href: `${root}pages/rekber/index.html` },
    { key: "cek-mafia", label: "Cek Mafia", href: `${root}pages/cek-mafia/index.html` },
    { key: "cek-kasus", label: "Cek Kasus Akun", href: `${root}pages/cek-kasus/index.html` }
  ];

  // 5 slot bottom navbar (tanpa Top Up)
  const bottomMenus = [
    { key: "beranda", label: "Beranda", href: `${root}index.html`, icon: "⌂" },
    { key: "cari", label: "Cari", href: `${root}pages/cari/index.html`, icon: "⌕" },
    { key: "toko-produk", label: "Toko", href: `${root}pages/toko-produk/index.html`, icon: "◈", center: true },
    { key: "riwayat-terjual", label: "Riwayat", href: `${root}pages/riwayat-terjual/index.html`, icon: "◷" },
    { key: "lainnya", label: "Lainnya", href: "#menu-drawer", icon: "☰", isDrawerTrigger: true }
  ];

  document.getElementById("hvTopHeader")?.remove();
  document.getElementById("hvDrawerBackdrop")?.remove();
  document.getElementById("hvBottomNav")?.remove();

  // Di sini kamu bisa atur posisi logo, judul, dan badge di header
  const header = document.createElement("header");
  header.id = "hvTopHeader";
  header.className = "hv-header";
  header.innerHTML = `
    <div class="hv-header-inner">
      <button type="button" id="hvHamburgerBtn" class="hv-hamburger" aria-label="Buka Menu">☰</button>
      <a href="${root}index.html" class="hv-brand-wrap">
        <span class="hv-brand-title">${HIVAI_CONFIG.brandName || "HIVAI MARKET"}</span>
      </a>
      <span class="hv-header-tag">MLBB</span>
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
          <a href="${m.href}" class="hv-drawer-link ${activeKey === m.key ? "active" : ""}">${m.label}</a>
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
      data-drawer-trigger="${b.isDrawerTrigger ? "1" : "0"}"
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

  bottomNav.querySelectorAll('[data-drawer-trigger="1"]').forEach(el => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      openDrawer();
    });
  });
}

// Otomatis pasang layout saat halaman siap
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("hvTopHeader")) renderLayout("beranda");
  });
} else if (!document.getElementById("hvTopHeader")) {
  renderLayout("beranda");
}

