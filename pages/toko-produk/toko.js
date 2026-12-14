import { fetchProducts, getTokoAnnouncementSetting } from "../../shared/js/supabase-service.js";

let tokoAnnouncementTypingTimer = null;

const TIER_KEYS = ["all", "junior", "beginner", "gold", "supreme"];
const ROLE_KEYS = ["all", "exp", "gold lane", "jungle", "mid", "roam"];

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatMultilineText(str) {
  return escapeHtml(str ?? "").replace(/\r?\n/g, "<br>");
}

function renderTokoAnnouncement(announcement) {
  const ann = document.getElementById("hvTokoAnnouncement");
  if (!ann) return;

  if (tokoAnnouncementTypingTimer) {
    clearTimeout(tokoAnnouncementTypingTimer);
    tokoAnnouncementTypingTimer = null;
  }

  const text = (announcement?.text || "").trim();
  const isActive = Boolean(announcement?.active);

  if (!isActive || !text) {
    ann.innerHTML = "";
    ann.classList.add("hidden");
    return;
  }

  ann.classList.remove("hidden");
  ann.innerHTML = `<span class="hv-announcement-text"></span>`;

  const textSpan = ann.querySelector(".hv-announcement-text");
  let index = 0;
  const speed = 35;

  function typeNextChar() {
    if (index < text.length) {
      textSpan.textContent += text.charAt(index);
      index++;
      tokoAnnouncementTypingTimer = setTimeout(typeNextChar, speed);
    } else {
      textSpan.classList.add("is-done");
    }
  }

  typeNextChar();
}

async function loadTokoAnnouncement() {
  const annEl = document.getElementById("hvTokoAnnouncement");
  try {
    const announcement = await getTokoAnnouncementSetting();
    renderTokoAnnouncement(announcement);
  } catch (err) {
    console.warn("Gagal memuat pengumuman toko produk:", err);
    if (annEl) {
      annEl.innerHTML = "";
      annEl.classList.add("hidden");
    }
  }
}

function getTierByPrice(price) {
  const num = Number(price || 0);
  if (num <= 100000) return { key: "junior", label: "JUNIOR" };
  if (num <= 300000) return { key: "beginner", label: "BEGINNER" };
  if (num <= 500000) return { key: "gold", label: "GOLD" };
  return { key: "supreme", label: "SUPREME" };
}

function renderCard(item) {
  const tier = getTierByPrice(item.price);
  return `
    <article class="hv-toko-card hv-tier-${tier.key}" data-product-id="${escapeHtml(item.id)}">
      <span class="hv-tier-badge">${tier.label}</span>
      ${item.image_url ? `<img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name || "Produk")}" class="hv-toko-img" />` : ""}
      <div class="hv-toko-body">
        <span class="hv-toko-cat">${escapeHtml(item.category || "umum")}</span>
        <h2 class="hv-toko-title">${escapeHtml(item.name || "-")}</h2>
        <p class="hv-toko-price">${formatRupiah(item.price)}</p>
      </div>
    </article>
  `;
}

let allReadyProducts = [];
let activeTierFilter = "all";
let activeRoleFilter = "all";

function matchRoleFilter(item, roleKey) {
  if (!roleKey || roleKey === "all") return true;
  const haystack = `${item?.name || ""} ${item?.description || ""} ${item?.category || ""}`.toLowerCase();
  return haystack.includes(roleKey.toLowerCase());
}

function updateTokoFilterCounts() {
  const tierCounts = {
    all: allReadyProducts.length,
    junior: 0,
    beginner: 0,
    gold: 0,
    supreme: 0
  };

  const roleCounts = {
    all: allReadyProducts.length,
    exp: 0,
    "gold lane": 0,
    jungle: 0,
    mid: 0,
    roam: 0
  };

  allReadyProducts.forEach((item) => {
    const tierKey = getTierByPrice(item.price).key;
    if (Object.prototype.hasOwnProperty.call(tierCounts, tierKey)) {
      tierCounts[tierKey] += 1;
    }

    ROLE_KEYS.forEach((rk) => {
      if (rk !== "all" && matchRoleFilter(item, rk)) {
        roleCounts[rk] += 1;
      }
    });
  });

  TIER_KEYS.forEach((tk) => {
    document.querySelectorAll(`[data-tier-count="${tk}"]`).forEach((el) => {
      el.textContent = String(tierCounts[tk] ?? 0);
    });
  });

  ROLE_KEYS.forEach((rk) => {
    document.querySelectorAll(`[data-role-count="${rk}"]`).forEach((el) => {
      el.textContent = String(roleCounts[rk] ?? 0);
    });
  });
}

function applyTokoFilters() {
  const listEl = document.getElementById("hvTokoList");
  const statusEl = document.getElementById("hvTokoStatus");
  if (!listEl) return;

  updateTokoFilterCounts();

  const filtered = allReadyProducts.filter((item) => {
    const tier = getTierByPrice(item.price);
    const tierMatch = activeTierFilter === "all" || tier.key === activeTierFilter;
    const roleMatch = matchRoleFilter(item, activeRoleFilter);
    return tierMatch && roleMatch;
  });

  if (!filtered.length) {
    listEl.innerHTML = `<p class="hv-toko-empty">Tidak ada produk yang cocok dengan filter ini.</p>`;
  } else {
    listEl.innerHTML = filtered.map(renderCard).join("");
  }

  if (statusEl) {
    statusEl.textContent = `Menampilkan ${filtered.length} dari ${allReadyProducts.length} produk ready`;
  }
}

function bindTokoFilterEvents() {
  const tierBar = document.getElementById("hvTierFilterBar");
  const roleBar = document.getElementById("hvRoleFilterBar");

  if (tierBar) {
    tierBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tier]");
      if (!btn) return;
      activeTierFilter = btn.dataset.tier || "all";
      tierBar.querySelectorAll("[data-tier]").forEach((el) => {
        el.classList.toggle("is-active", el === btn);
      });
      applyTokoFilters();
    });
  }

  if (roleBar) {
    roleBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-role]");
      if (!btn) return;
      activeRoleFilter = btn.dataset.role || "all";
      roleBar.querySelectorAll("[data-role]").forEach((el) => {
        el.classList.toggle("is-active", el === btn);
      });
      applyTokoFilters();
    });
  }
}

export async function initTokoPage() {
  loadTokoAnnouncement();

  const listEl = document.getElementById("hvTokoList");
  const statusEl = document.getElementById("hvTokoStatus");

  if (!listEl) return;

  try {
    if (statusEl) statusEl.textContent = "Mengambil data stok dari Supabase...";
    const allProducts = await fetchProducts();
    const readyProducts = (allProducts || []).filter((item) => Number(item.stock || 0) > 0);

    allReadyProducts = readyProducts;

    if (!readyProducts.length) {
      updateTokoFilterCounts();
      listEl.innerHTML = `<p class="hv-toko-empty">Belum ada produk ready saat ini.</p>`;
      if (statusEl) statusEl.textContent = "0 produk ready";
      return;
    }

    bindTokoFilterEvents();
    bindTokoCardClick();
    applyTokoFilters();
  } catch (err) {
    listEl.innerHTML = `<p class="hv-toko-empty">Gagal memuat katalog produk.</p>`;
    if (statusEl) statusEl.textContent = err.message || "Terjadi kesalahan saat memuat data.";
  }
}
let activeCheckoutProduct = null;
let qrisPaidConfirmed = false;

function ensureTokoModalElements() {
  let backdrop = document.getElementById("hvTokoModalBackdrop");
  if (backdrop) return backdrop;

  backdrop = document.createElement("div");
  backdrop.id = "hvTokoModalBackdrop";
  backdrop.className = "hv-modal-backdrop hidden";
  backdrop.innerHTML = `
    <div class="hv-modal-card" role="dialog" aria-modal="true">
      <button type="button" id="hvTokoModalClose" class="hv-modal-close" aria-label="Tutup">&times;</button>
      <div id="hvTokoModalBody"></div>
    </div>
  `;
  document.body.appendChild(backdrop);

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop || e.target.id === "hvTokoModalClose") {
      closeTokoModal();
    }
  });

  return backdrop;
}

function closeTokoModal() {
  const backdrop = document.getElementById("hvTokoModalBackdrop");
  if (!backdrop) return;
  backdrop.classList.add("hidden");
  activeCheckoutProduct = null;
  qrisPaidConfirmed = false;
}

function openProductDetailModal(productId) {
  const item = allReadyProducts.find((p) => String(p.id) === String(productId));
  if (!item) return;

  activeCheckoutProduct = item;
  qrisPaidConfirmed = false;

  const backdrop = ensureTokoModalElements();
  const body = document.getElementById("hvTokoModalBody");
  const tier = getTierByPrice(item.price);

  body.innerHTML = `
    ${item.image_url ? `<img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name || "Produk")}" class="hv-modal-img" />` : ""}
    <div class="hv-modal-meta">
      <span class="hv-toko-cat">${escapeHtml(item.category || "umum")}</span>
      <span class="hv-modal-tier-tag">${tier.label}</span>
    </div>
    <h2 class="hv-modal-title">${escapeHtml(item.name || "-")}</h2>
    <p class="hv-modal-price">${formatRupiah(item.price)}</p>
    <p class="hv-modal-stock">Stok tersedia: <strong>${escapeHtml(item.stock ?? 1)}</strong></p>
    <div class="hv-modal-desc">${formatMultilineText(item.description || "Tidak ada deskripsi tambahan.")}</div>
    <div class="hv-modal-actions">
      <button type="button" id="hvBtnOpenCo" class="hv-btn-co-primary">CO</button>
    </div>
  `;

  backdrop.classList.remove("hidden");
  document.getElementById("hvBtnOpenCo")?.addEventListener("click", () => {
    renderCheckoutMethodStep(item);
  });
}

function renderCheckoutMethodStep(item) {
  const body = document.getElementById("hvTokoModalBody");
  if (!body) return;

  qrisPaidConfirmed = false;

  body.innerHTML = `
    <button type="button" id="hvBtnBackDetail" class="hv-btn-link">&larr; Kembali ke detail produk</button>
    <h2 class="hv-modal-title">Pilih Metode Pembelian</h2>
    <p class="hv-modal-sub">${escapeHtml(item.name || "-")} — <strong>${formatRupiah(item.price)}</strong></p>

    <div class="hv-method-list">
      <button type="button" id="hvMethodQrisDana" class="hv-method-btn is-selected">
        <strong>Checkout Langsung (QRIS DANA)</strong>
        <small>Bayar via QRIS DANA, lalu isi Gmail tujuan pemindahan akun</small>
      </button>
      <button type="button" class="hv-method-btn is-disabled" disabled>
        <strong>Cicil</strong>
        <small>Tahap berikutnya</small>
      </button>
      <button type="button" class="hv-method-btn is-disabled" disabled>
        <strong>Rental</strong>
        <small>Tahap berikutnya</small>
      </button>
      <button type="button" class="hv-method-btn is-disabled" disabled>
        <strong>Rekber</strong>
        <small>Tahap berikutnya</small>
      </button>
    </div>

    <div id="hvQrisDanaPanel" class="hv-qris-panel">
      <p class="hv-qris-note">Scan QRIS DANA di bawah ini dengan nominal <strong>${formatRupiah(item.price)}</strong>:</p>
      <img
        src="../../shared/assets/images/qris-dana.png"
        alt="QRIS DANA Hivai Market"
        class="hv-qris-img"
      />
      <button type="button" id="hvBtnConfirmQris" class="hv-btn-co-primary">
        Saya Sudah Bayar via QRIS DANA
      </button>
      <div id="hvGmailChatBox" class="hv-gmail-box hidden">
        <div class="hv-chat-bubble">
          Pembayaran dikonfirmasi. Silakan masukkan <strong>alamat Gmail</strong> tujuan pemindahan akun:
        </div>
        <label for="hvBuyerGmailInput" class="hv-gmail-label">Alamat Gmail Tujuan</label>
        <input
          type="email"
          id="hvBuyerGmailInput"
          class="hv-gmail-input"
          placeholder="contoh: pembeli@gmail.com"
          required
        />
        <button type="button" id="hvBtnSubmitGmailOrder" class="hv-btn-co-primary">
          Kirim Gmail &amp; Simpan Rekap
        </button>
        <div id="hvGmailOrderResult" class="hv-order-result hidden"></div>
      </div>
    </div>
  `;

  document.getElementById("hvBtnBackDetail")?.addEventListener("click", () => {
    openProductDetailModal(item.id);
  });

  document.getElementById("hvBtnConfirmQris")?.addEventListener("click", () => {
    qrisPaidConfirmed = true;
    const gmailBox = document.getElementById("hvGmailChatBox");
    const confirmBtn = document.getElementById("hvBtnConfirmQris");
    if (confirmBtn) confirmBtn.textContent = "Pembayaran Dikonfirmasi ✓";
    if (gmailBox) {
      gmailBox.classList.remove("hidden");
      document.getElementById("hvBuyerGmailInput")?.focus();
    }
  });

  document.getElementById("hvBtnSubmitGmailOrder")?.addEventListener("click", () => {
    if (!qrisPaidConfirmed) return;
    const inputEl = document.getElementById("hvBuyerGmailInput");
    const resultEl = document.getElementById("hvGmailOrderResult");
    const gmailVal = (inputEl?.value || "").trim();

    if (!gmailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gmailVal)) {
      if (resultEl) {
        resultEl.classList.remove("hidden");
        resultEl.textContent = "Masukkan alamat Gmail yang valid terlebih dahulu.";
      }
      return;
    }

    const summaryText = [
      `Produk: ${item.name || "-"}`,
      `Harga: ${formatRupiah(item.price)}`,
      `Metode: Checkout Langsung (QRIS DANA)`,
      `Gmail Tujuan: ${gmailVal}`
    ].join(" | ");

    if (resultEl) {
      resultEl.classList.remove("hidden");
      resultEl.innerHTML = `
        <strong>Data siap diproses!</strong><br />
        <span>${escapeHtml(summaryText)}</span>
      `;
    }
  });
}

function bindTokoCardClick() {
  const listEl = document.getElementById("hvTokoList");
  if (!listEl) return;

  listEl.addEventListener("click", (e) => {
    const card = e.target.closest(".hv-toko-card[data-product-id]");
    if (!card) return;
    openProductDetailModal(card.dataset.productId);
  });
}
