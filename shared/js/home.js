// shared/js/home.js
import { renderLayout } from "./layout.js";
import { getAnnouncementSetting } from "./supabase-service.js";

renderLayout("home");

let allProducts = [];

let announcementTypingTimer = null;

function renderAnnouncement(announcement) {
  const ann = document.getElementById("hvAnnouncement");
  if (!ann) return;

  if (announcementTypingTimer) {
    clearTimeout(announcementTypingTimer);
    announcementTypingTimer = null;
  }

  const text = (announcement?.text || "").trim();
  const isActive = Boolean(announcement?.active);

  if (!isActive || !text) {
    ann.innerHTML = "";
    ann.classList.add("hidden");
    return;
  }

  ann.classList.remove("hidden");
  ann.innerHTML = `<span class="hv-announcement-text"></span><span class="hv-typing-cursor">|</span>`;

  const textSpan = ann.querySelector(".hv-announcement-text");
  let index = 0;
  const speed = 42; // kecepatan ketik (ms per huruf, makin kecil makin cepat)

  function typeNextChar() {
    if (index < text.length) {
      textSpan.textContent += text.charAt(index);
      index++;
      announcementTypingTimer = setTimeout(typeNextChar, speed);
    }
  }

  typeNextChar();
}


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
  const annEl = document.getElementById("hvAnnouncement");

  try {
    const announcement = await getAnnouncementSetting();
    renderAnnouncement(announcement);
  } catch (err) {
    console.warn("Gagal memuat pengumuman:", err);
    if (annEl) {
      annEl.textContent = "";
      annEl.classList.add("hidden");
    }
  }

  renderStats([], []);
  renderFilteredProducts();
  renderReviews([]);

  document.getElementById("filterBudget")?.addEventListener("change", renderFilteredProducts);
  document.getElementById("filterSkinKeyword")?.addEventListener("input", renderFilteredProducts);
}

initHome();
