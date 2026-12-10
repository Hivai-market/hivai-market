import { fetchProducts, getTokoAnnouncementSetting } from "../../shared/js/supabase-service.js";

let tokoAnnouncementTypingTimer = null;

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
    <article class="hv-toko-card hv-tier-${tier.key}">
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

export async function initTokoPage() {
  loadTokoAnnouncement();

  const listEl = document.getElementById("hvTokoList");
  const statusEl = document.getElementById("hvTokoStatus");

  if (!listEl) return;

  try {
    if (statusEl) statusEl.textContent = "Mengambil data stok dari Supabase...";
    const allProducts = await fetchProducts();
    const readyProducts = (allProducts || []).filter((item) => Number(item.stock || 0) > 0);

    if (!readyProducts.length) {
      listEl.innerHTML = `<p class="hv-toko-empty">Belum ada produk ready saat ini.</p>`;
      if (statusEl) statusEl.textContent = "0 produk ready";
      return;
    }

    listEl.innerHTML = readyProducts.map(renderCard).join("");
    if (statusEl) statusEl.textContent = `Menampilkan ${readyProducts.length} produk ready`;
  } catch (err) {
    listEl.innerHTML = `<p class="hv-toko-empty">Gagal memuat katalog produk.</p>`;
    if (statusEl) statusEl.textContent = err.message || "Terjadi kesalahan saat memuat data.";
  }
}
