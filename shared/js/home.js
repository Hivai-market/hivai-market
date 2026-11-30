// shared/js/home.js
import { renderLayout } from "./layout.js";
import { SupabaseService } from "./supabase-service.js";
import { HIVAI_CONFIG } from "./config.js";

renderLayout("home");

let allProducts = [];

function formatRupiah(num) {
  const n = Number(num || 0);
  return "Rp " + n.toLocaleString("id-ID");
}

function isProductReady(item) {
  return Number(item.stock ?? 0) > 0;
}

function renderStats(products, reviews) {
  const readyCount = products.filter(isProductReady).length;
  const soldCount = products.filter(p => !isProductReady(p)).length;

  const elReady = document.getElementById("statReadyCount");
  const elSold = document.getElementById("statSoldCount");
  const elRev = document.getElementById("statReviewCount");

  if (elReady) elReady.textContent = String(readyCount);
  if (elSold) elSold.textContent = String(soldCount);
  if (elRev) elRev.textContent = String(reviews.length);
}

function openProductModal(product) {
  const backdrop = document.getElementById("productModalBackdrop");
  const box = document.getElementById("productModalContent");
  if (!backdrop || !box) return;

  const ready = isProductReady(product);
  const waText = encodeURIComponent(
    `Halo Admin Hivai Market, saya tertarik dengan produk:\n- Nama: ${product.name}\n- Harga: ${formatRupiah(product.price)}\n- ID: ${product.id}`
  );
  const waUrl = `https://wa.me/${HIVAI_CONFIG.contacts.whatsapp}?text=${waText}`;

  box.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
      <strong>${product.name || "Detail Produk"}</strong>
      <button type="button" id="closeProductModal" class="hv-close-btn">✕</button>
    </div>
    <img src="${product.image_url || "./shared/assets/images/mascot-placeholder.png"}" alt="${product.name}" class="hv-card-img" style="margin-bottom:10px;" />
    <div class="hv-price" style="margin-bottom:6px;">${formatRupiah(product.price)}</div>
    <div class="${ready ? "hv-status-ready" : "hv-status-sold"}" style="margin-bottom:10px;">
      Status: ${ready ? `READY (Stok: ${product.stock})` : "SOLD / HABIS"}
    </div>
    <p class="hv-section-sub" style="white-space:pre-line;">${product.description || "Tidak ada deskripsi tambahan."}</p>
    <div class="hv-btn-row">
      ${
        ready
          ? `<a href="${waUrl}" target="_blank" rel="noopener" class="hv-btn hv-btn-primary" style="flex:1;">Beli via WhatsApp</a>`
          : `<button type="button" class="hv-btn hv-btn-outline" style="flex:1;" disabled>Produk Sudah Sold</button>`
      }
    </div>
  `;

  backdrop.classList.remove("hidden");
  document.getElementById("closeProductModal")?.addEventListener("click", () => {
    backdrop.classList.add("hidden");
  });
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) backdrop.classList.add("hidden");
  });
}

function renderFilteredProducts() {
  const grid = document.getElementById("filteredCatalogGrid");
  if (!grid) return;

  const maxBudget = Number(document.getElementById("filterBudget")?.value || 0);
  const keyword = (document.getElementById("filterSkinKeyword")?.value || "").trim().toLowerCase();

  const readyItems = allProducts.filter(isProductReady).filter(item => {
    const price = Number(item.price || 0);
    const matchesBudget = !maxBudget || price <= maxBudget;
    const haystack = `${item.name || ""} ${item.category || ""} ${item.description || ""}`.toLowerCase();
    const matchesKeyword = !keyword || haystack.includes(keyword);
    return matchesBudget && matchesKeyword;
  });

  if (!readyItems.length) {
    grid.innerHTML = `<p class="hv-section-sub">Tidak ada produk ready yang cocok dengan filter saat ini.</p>`;
    return;
  }

  grid.innerHTML = readyItems.slice(0, 6).map(item => `
    <article class="hv-card" data-id="${item.id}">
      <img src="${item.image_url || "./shared/assets/images/mascot-placeholder.png"}" alt="${item.name}" class="hv-card-img" loading="lazy" />
      <div>
        <div class="hv-status-ready">READY</div>
        <strong style="font-size:0.9rem; display:block; margin:2px 0;">${item.name || "-"}</strong>
        <div class="hv-price">${formatRupiah(item.price)}</div>
      </div>
      <button type="button" class="hv-btn hv-btn-outline btn-detail" data-id="${item.id}">Lihat Detail</button>
    </article>
  `).join("");

  grid.querySelectorAll(".btn-detail").forEach(btn => {
    btn.addEventListener("click", () => {
      const found = allProducts.find(p => String(p.id) === String(btn.dataset.id));
      if (found) openProductModal(found);
    });
  });
}

function renderReviews(reviews) {
  const container = document.getElementById("reviewsList");
  if (!container) return;

  if (!reviews.length) {
    container.innerHTML = `<p class="hv-section-sub">Belum ada ulasan pembeli di database.</p>`;
    return;
  }

  container.innerHTML = reviews.slice(0, 6).map(rev => {
    const stars = "★".repeat(Math.max(1, Math.min(5, Number(rev.rating || 5))));
    return `
      <article class="hv-card">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <strong>${rev.nama_pembeli || "Pembeli"}</strong>
            <span style="color:#f59e0b; font-size:0.85rem;">${stars}</span>
          </div>
          <p class="hv-section-sub" style="margin-bottom:0;">"${rev.komentar || "-"}"</p>
        </div>
      </article>
    `;
  }).join("");
}

async function initHome() {
  const [settings, products, reviews] = await Promise.all([
    SupabaseService.getSettings(),
    SupabaseService.getProducts(),
    SupabaseService.getReviews()
  ]);

  allProducts = products;

  // Apply settings dinamis
  const ann = document.getElementById("hvAnnouncement");
  if (ann) ann.textContent = settings.announcement_text;

  const badge = document.getElementById("heroBadge");
  const title = document.getElementById("heroTitle");
  const sub = document.getElementById("heroSubtitle");
  const img = document.getElementById("heroImage");
  const priceNote = document.getElementById("priceGuideNote");

  if (badge) badge.textContent = settings.hero_badge;
  if (title) title.textContent = settings.hero_title;
  if (sub) sub.textContent = settings.hero_subtitle;
  if (img && settings.hero_image) img.src = settings.hero_image;
  if (priceNote) priceNote.textContent = settings.price_guide_note;

  const csTele = document.getElementById("btnCsTele");
  const mediaTele = document.getElementById("btnMediaTele");
  const mediaWa = document.getElementById("btnMediaWa");
  if (csTele) csTele.href = HIVAI_CONFIG.contacts.telegramCs;
  if (mediaTele) mediaTele.href = HIVAI_CONFIG.contacts.telegramCs;
  if (mediaWa) mediaWa.href = `https://wa.me/${HIVAI_CONFIG.contacts.whatsapp}`;

  renderStats(allProducts, reviews);
  renderFilteredProducts();
  renderReviews(reviews);

  document.getElementById("filterBudget")?.addEventListener("change", renderFilteredProducts);
  document.getElementById("filterSkinKeyword")?.addEventListener("input", renderFilteredProducts);
}

initHome();
