import {
  escapeHtml,
  formatMultilineText,
  formatRupiah,
  getTierByPrice
} from "./format-tier.js";

let activeCheckoutProduct = null;
let onResetCheckoutState = null;
let onSelectCheckoutMethod = null;

export function registerCheckoutHandlers({ onReset, onSelectMethod } = {}) {
  onResetCheckoutState = onReset || null;
  onSelectCheckoutMethod = onSelectMethod || null;
}

export function getActiveCheckoutProduct() {
  return activeCheckoutProduct;
}

export function ensureTokoModalElements() {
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

export function closeTokoModal() {
  const backdrop = document.getElementById("hvTokoModalBackdrop");
  if (!backdrop) return;
  backdrop.classList.add("hidden");
  activeCheckoutProduct = null;
  if (typeof onResetCheckoutState === "function") {
    onResetCheckoutState();
  }
}

export function openProductDetailModal(item) {
  if (!item) return;

  activeCheckoutProduct = item;
  if (typeof onResetCheckoutState === "function") {
    onResetCheckoutState();
  }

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
      <button type="button" id="hvBtnOpenCo" class="hv-btn-co-primary">Checkout</button>
    </div>
  `;

  backdrop.classList.remove("hidden");
  document.getElementById("hvBtnOpenCo")?.addEventListener("click", () => {
    if (typeof onSelectCheckoutMethod === "function") {
      onSelectCheckoutMethod(item);
    }
  });
}
