import { fetchProducts } from "../../shared/js/supabase-service.js";
import { loadTokoAnnouncement } from "./announcement.js";
import {
  escapeHtml,
  formatRupiah,
  getTierByPrice,
  matchRoleFilter,
  ROLE_KEYS,
  TIER_KEYS
} from "./format-tier.js";
import { openProductDetailModal, registerCheckoutHandlers } from "./modal.js";
import { renderCheckoutMethodStep, resetQrisCheckoutState } from "./checkout-qris.js";

let allReadyProducts = [];
let activeTierFilter = "all";
let activeRoleFilter = "all";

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

function bindTokoCardClick() {
  const listEl = document.getElementById("hvTokoList");
  if (!listEl) return;

  listEl.addEventListener("click", (e) => {
    const card = e.target.closest(".hv-toko-card[data-product-id]");
    if (!card) return;
    const item = allReadyProducts.find((p) => String(p.id) === String(card.dataset.productId));
    if (item) {
      openProductDetailModal(item);
    }
  });
}

export async function initTokoPage() {
  registerCheckoutHandlers({
    onReset: resetQrisCheckoutState,
    onSelectMethod: renderCheckoutMethodStep
  });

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
