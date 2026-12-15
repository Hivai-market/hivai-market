const ADMIN_ACCESS_CODE = "hivai2026";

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

function renderStars(rating) {
  const val = Math.max(1, Math.min(5, Number(rating || 5)));
  return "★".repeat(val) + "☆".repeat(5 - val);
}

function initAuth() {
  const gate = document.getElementById("hvAdminGate");
  const panel = document.getElementById("hvAdminPanel");
  const form = document.getElementById("hvAdminLoginForm");
  const input = document.getElementById("hvAdminPinInput");
  const msg = document.getElementById("hvAdminLoginMsg");

  if (!gate || !panel || !form) return;

  if (sessionStorage.getItem("hv_admin_auth") === "1") {
    gate.classList.add("hidden");
    panel.classList.remove("hidden");
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!input) return;
    if (input.value.trim() === ADMIN_ACCESS_CODE) {
      sessionStorage.setItem("hv_admin_auth", "1");
      if (msg) msg.textContent = "";
      gate.classList.add("hidden");
      panel.classList.remove("hidden");
    } else if (msg) {
      msg.textContent = "Kode akses salah. Coba lagi.";
    }
  });
}

function switchTab(target) {
  const buttons = document.querySelectorAll(".hv-tab-btn");
  const contents = document.querySelectorAll(".hv-tab-content");
  buttons.forEach((b) => b.classList.toggle("active", b.dataset.tab === target));
  contents.forEach((c) => c.classList.toggle("active", c.id === `tab-${target}`));
}

function initTabs() {
  const buttons = document.querySelectorAll(".hv-tab-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
}

async function getService() {
  return await import("./supabase-service.js");
}

async function initAnnouncement() {
  const form = document.getElementById("hvAnnouncementForm");
  const textEl = document.getElementById("hvAnnouncementText");
  const activeEl = document.getElementById("hvAnnouncementActive");
  const resetBtn = document.getElementById("hvResetAnnouncementBtn");
  const statusEl = document.getElementById("hvAnnouncementStatus");
  const submitBtn = form?.querySelector('button[type="submit"]');

  if (!form || !textEl || !activeEl) return;

  let service = null;
  try {
    service = await getService();
    if (statusEl) statusEl.textContent = "Memuat pengumuman dari Supabase...";
    const saved = await service.getAnnouncementSetting();
    textEl.value = saved.text || "";
    activeEl.checked = Boolean(saved.active);
    if (statusEl) statusEl.textContent = "Terhubung ke Supabase.";
  } catch (err) {
    if (statusEl) statusEl.textContent = err.message;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submitBtn) submitBtn.disabled = true;
    try {
      service = service || (await getService());
      if (statusEl) statusEl.textContent = "Menyimpan ke Supabase...";
      await service.saveAnnouncementSetting({
        text: textEl.value.trim(),
        active: activeEl.checked,
        updatedAt: new Date().toISOString(),
      });
      if (statusEl) statusEl.textContent = "Pengumuman tersimpan di Supabase.";
    } catch (err) {
      if (statusEl) statusEl.textContent = err.message;
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", async () => {
      resetBtn.disabled = true;
      try {
        service = service || (await getService());
        textEl.value = "";
        activeEl.checked = false;
        await service.saveAnnouncementSetting({
          text: "",
          active: false,
          updatedAt: new Date().toISOString(),
        });
        if (statusEl) statusEl.textContent = "Pengumuman direset di Supabase.";
      } catch (err) {
        if (statusEl) statusEl.textContent = err.message;
      } finally {
        resetBtn.disabled = false;
      }
    });
  }
}

async function initTokoAnnouncement() {
  const form = document.getElementById("hvTokoAnnouncementForm");
  const textEl = document.getElementById("hvTokoAnnouncementText");
  const activeEl = document.getElementById("hvTokoAnnouncementActive");
  const resetBtn = document.getElementById("hvResetTokoAnnouncementBtn");
  const statusEl = document.getElementById("hvTokoAnnouncementStatus");
  const submitBtn = form?.querySelector('button[type="submit"]');

  if (!form || !textEl || !activeEl) return;

  let service = null;
  try {
    service = await getService();
    if (statusEl) statusEl.textContent = "Memuat pengumuman toko dari Supabase...";
    const saved = await service.getTokoAnnouncementSetting();
    textEl.value = saved.text || "";
    activeEl.checked = Boolean(saved.active);
    if (statusEl) statusEl.textContent = "Terhubung ke Supabase.";
  } catch (err) {
    if (statusEl) statusEl.textContent = err.message;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submitBtn) submitBtn.disabled = true;
    try {
      service = service || (await getService());
      if (statusEl) statusEl.textContent = "Menyimpan pengumuman toko...";
      await service.saveTokoAnnouncementSetting({
        text: textEl.value.trim(),
        active: activeEl.checked,
        updatedAt: new Date().toISOString(),
      });
      if (statusEl) statusEl.textContent = "Pengumuman toko tersimpan di Supabase.";
    } catch (err) {
      if (statusEl) statusEl.textContent = err.message;
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", async () => {
      resetBtn.disabled = true;
      try {
        service = service || (await getService());
        textEl.value = "";
        activeEl.checked = false;
        await service.saveTokoAnnouncementSetting({
          text: "",
          active: false,
          updatedAt: new Date().toISOString(),
        });
        if (statusEl) statusEl.textContent = "Pengumuman toko direset di Supabase.";
      } catch (err) {
        if (statusEl) statusEl.textContent = err.message;
      } finally {
        resetBtn.disabled = false;
      }
    });
  }
}

async function initProducts() {
  const form = document.getElementById("hvProductForm");
  const formTitleEl = document.getElementById("hvProductFormTitle");
  const idEl = document.getElementById("hvProductId");
  const nameEl = document.getElementById("hvProductName");
  const priceEl = document.getElementById("hvProductPrice");
  const stockEl = document.getElementById("hvProductStock");
  const categoryEl = document.getElementById("hvProductCategory");
  const sellerPhoneEl = document.getElementById("hvProductSellerPhone");
  const imageEl = document.getElementById("hvProductImage");
  const descEl = document.getElementById("hvProductDesc");
  const clearBtn = document.getElementById("hvClearProductBtn");
  const readyListEl = document.getElementById("hvReadyProductList");
  const soldListEl = document.getElementById("hvSoldProductList");
  const readyCountEl = document.getElementById("hvReadyCount");
  const soldCountEl = document.getElementById("hvSoldCount");
  const msgEl = document.getElementById("hvProductStatusMsg");

  if (!form || !readyListEl || !soldListEl) return;

  let service = null;
  let cachedProducts = [];

  function resetForm() {
    form.reset();
    idEl.value = "";
    stockEl.value = "1";
    if (formTitleEl) formTitleEl.textContent = "Tambah / Edit Produk";
  }

  function renderProductCard(item, isSold) {
    const badge = isSold
      ? '<span class="hv-status-pill hv-pill-sold">SOLD</span>'
      : '<span class="hv-status-pill hv-pill-ready">READY</span>';

    const quickActionBtn = isSold
      ? `<button type="button" class="hv-admin-btn hv-btn-primary" data-restock="${item.id}">Restock</button>`
      : `<button type="button" class="hv-admin-btn hv-btn-warning" data-sold="${item.id}">Tandai Sold</button>`;

    return `
      <div class="hv-admin-item">
        <div>
          <strong>${escapeHtml(item.name || "-")}</strong>${badge}
          <div class="hv-admin-muted">
            ${formatRupiah(item.price)} • Stok: ${Number(item.stock || 0)} • ${escapeHtml(item.category || "umum")}
          </div>
          ${item.description ? `<div class="hv-admin-muted" style="white-space: pre-line; line-height: 1.45;">${formatMultilineText(item.description)}</div>` : ""}
        </div>
        <div class="hv-admin-row">
          ${quickActionBtn}
          <button type="button" class="hv-admin-btn hv-btn-secondary" data-edit="${item.id}">Edit</button>
          <button type="button" class="hv-admin-btn hv-btn-danger" data-del="${item.id}">Hapus</button>
        </div>
      </div>
    `;
  }

  function renderLists(items) {
    const readyItems = items.filter((item) => Number(item.stock || 0) > 0);
    const soldItems = items.filter((item) => Number(item.stock || 0) <= 0);

    if (readyCountEl) readyCountEl.textContent = String(readyItems.length);
    if (soldCountEl) soldCountEl.textContent = String(soldItems.length);

    readyListEl.innerHTML = readyItems.length
      ? readyItems.map((item) => renderProductCard(item, false)).join("")
      : '<p class="hv-admin-muted">Belum ada produk ready.</p>';

    soldListEl.innerHTML = soldItems.length
      ? soldItems.map((item) => renderProductCard(item, true)).join("")
      : '<p class="hv-admin-muted">Belum ada produk sold.</p>';
  }

  async function loadProducts() {
    try {
      service = service || (await getService());
      if (msgEl) msgEl.textContent = "Memuat data produk dari Supabase...";
      cachedProducts = await service.fetchProducts();
      renderLists(cachedProducts);
      if (msgEl) msgEl.textContent = `Total: ${cachedProducts.length} produk.`;
    } catch (err) {
      readyListEl.innerHTML = '<p class="hv-admin-muted">Gagal memuat produk ready.</p>';
      soldListEl.innerHTML = '<p class="hv-admin-muted">Gagal memuat produk sold.</p>';
      if (msgEl) msgEl.textContent = err.message;
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const existingId = idEl.value.trim();

    const payload = {
      name: nameEl.value.trim(),
      price: Number(priceEl.value || 0),
      stock: Number(stockEl.value || 0),
      category: categoryEl ? categoryEl.value.trim() || "umum" : "umum",
      seller_phone: sellerPhoneEl ? sellerPhoneEl.value.trim() || null : null,
      image_url: imageEl ? imageEl.value.trim() || null : null,
      description: descEl ? descEl.value.trim() || null : null,
    };

    try {
      service = service || (await getService());
      if (msgEl) msgEl.textContent = "Menyimpan produk ke Supabase...";
      if (existingId) {
        await service.updateProduct(existingId, payload);
        if (msgEl) msgEl.textContent = "Produk diperbarui.";
      } else {
        await service.createProduct({
          ...payload,
          created_at: new Date().toISOString(),
        });
        if (msgEl) msgEl.textContent = "Produk baru ditambahkan.";
      }

      resetForm();
      await loadProducts();
    } catch (err) {
      if (msgEl) msgEl.textContent = err.message;
    }
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      resetForm();
      if (msgEl) msgEl.textContent = "";
    });
  }

  async function handleProductAction(e) {
    const editId = e.target.dataset.edit;
    const delId = e.target.dataset.del;
    const soldId = e.target.dataset.sold;
    const restockId = e.target.dataset.restock;

    if (editId) {
      const target = cachedProducts.find((x) => String(x.id) === String(editId));
      if (!target) return;
      idEl.value = target.id;
      nameEl.value = target.name || "";
      priceEl.value = target.price ?? 0;
      stockEl.value = target.stock ?? 0;
      if (categoryEl) categoryEl.value = target.category || "";
      if (sellerPhoneEl) sellerPhoneEl.value = target.seller_phone || "";
      if (imageEl) imageEl.value = target.image_url || "";
      if (descEl) descEl.value = target.description || "";
      if (formTitleEl) formTitleEl.textContent = `Edit Produk: ${target.name}`;
      switchTab("ready");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (soldId) {
      try {
        service = service || (await getService());
        if (msgEl) msgEl.textContent = "Memindahkan ke Produk Sold...";
        await service.updateProduct(soldId, { stock: 0 });
        await loadProducts();
        if (msgEl) msgEl.textContent = "Produk ditandai Sold.";
      } catch (err) {
        if (msgEl) msgEl.textContent = err.message;
      }
      return;
    }

    if (restockId) {
      try {
        service = service || (await getService());
        if (msgEl) msgEl.textContent = "Mengembalikan ke Produk Ready...";
        await service.updateProduct(restockId, { stock: 1 });
        await loadProducts();
        if (msgEl) msgEl.textContent = "Produk kembali ke Ready (stok 1).";
      } catch (err) {
        if (msgEl) msgEl.textContent = err.message;
      }
      return;
    }

    if (delId) {
      try {
        service = service || (await getService());
        if (msgEl) msgEl.textContent = "Menghapus produk...";
        await service.deleteProduct(delId);
        await loadProducts();
        if (msgEl) msgEl.textContent = "Produk dihapus dari Supabase.";
      } catch (err) {
        if (msgEl) msgEl.textContent = err.message;
      }
    }
  }

  readyListEl.addEventListener("click", handleProductAction);
  soldListEl.addEventListener("click", handleProductAction);

  await loadProducts();
}

async function initReviews() {
  const listEl = document.getElementById("hvReviewList");
  const countEl = document.getElementById("hvReviewCount");
  const msgEl = document.getElementById("hvReviewStatusMsg");

  if (!listEl) return;

  let service = null;

  async function loadReviews() {
    try {
      service = service || (await getService());
      if (msgEl) msgEl.textContent = "Memuat ulasan dari Supabase...";
      const reviews = await service.fetchReviews();
      if (countEl) countEl.textContent = String(reviews.length);

      if (!reviews.length) {
        listEl.innerHTML = '<p class="hv-admin-muted">Belum ada ulasan pembeli.</p>';
        if (msgEl) msgEl.textContent = "";
        return;
      }

      listEl.innerHTML = reviews
        .map(
          (r) => `
        <div class="hv-admin-item">
          <div>
            <strong>${escapeHtml(r.nama_pembeli || "Pembeli")}</strong>
            <span class="hv-admin-muted" style="color:#fbbf24;margin-left:6px;">${renderStars(r.rating)}</span>
            <div class="hv-admin-muted">${escapeHtml(r.komentar || "-")}</div>
            <div class="hv-admin-muted">Produk ID: ${escapeHtml(r.produk_id || "-")}</div>
          </div>
          <div class="hv-admin-row">
            <button type="button" class="hv-admin-btn hv-btn-danger" data-del-review="${r.id}">Hapus</button>
          </div>
        </div>
      `
        )
        .join("");

      if (msgEl) msgEl.textContent = `Total ulasan: ${reviews.length}`;
    } catch (err) {
      listEl.innerHTML = '<p class="hv-admin-muted">Gagal memuat ulasan.</p>';
      if (msgEl) msgEl.textContent = err.message;
    }
  }

  listEl.addEventListener("click", async (e) => {
    const delId = e.target.dataset.delReview;
    if (!delId) return;
    try {
      service = service || (await getService());
      if (msgEl) msgEl.textContent = "Menghapus ulasan...";
      await service.deleteReview(delId);
      await loadReviews();
      if (msgEl) msgEl.textContent = "Ulasan dihapus.";
    } catch (err) {
      if (msgEl) msgEl.textContent = err.message;
    }
  });

  await loadReviews();
}

async function initOrders() {
  const listEl = document.getElementById("hvOrderList");
  const countEl = document.getElementById("hvOrderCount");
  const msgEl = document.getElementById("hvOrderStatusMsg");

  if (!listEl) return;

  let service = null;

  function renderOrderStatusBadge(status) {
    const raw = String(status || "menunggu_konfirmasi_admin");
    if (raw === "dikonfirmasi") {
      return '<span class="hv-status-pill hv-pill-ready">DIKONFIRMASI</span>';
    }
    if (raw === "ditolak") {
      return '<span class="hv-status-pill hv-pill-sold">DITOLAK</span>';
    }
    return '<span class="hv-status-pill">MENUNGGU KONFIRMASI</span>';
  }

  async function loadOrders() {
    try {
      service = service || (await getService());
      if (msgEl) msgEl.textContent = "Memuat daftar pesanan dari Supabase...";
      const orders = await service.fetchOrders();
      if (countEl) countEl.textContent = String(orders.length);

      if (!orders.length) {
        listEl.innerHTML = '<p class="hv-admin-muted">Belum ada pesanan masuk.</p>';
        if (msgEl) msgEl.textContent = "";
        return;
      }

      listEl.innerHTML = orders
        .map((o) => {
          const waPhone = String(o.buyer_phone || "").replace(/\D/g, "");
          const waText = encodeURIComponent(
            `Halo, pesanan ${o.order_code || ""} (${o.product_name || ""}) telah kami terima.`
          );
          const isPending = (o.status || "menunggu_konfirmasi_admin") === "menunggu_konfirmasi_admin";

          return `
            <div class="hv-admin-item">
              <div>
                <strong>${escapeHtml(o.order_code || "-")} — ${escapeHtml(o.product_name || "-")}</strong>
                ${renderOrderStatusBadge(o.status)}
                <div class="hv-admin-muted">
                  Nominal: <strong>${formatRupiah(o.price)}</strong> • Metode: ${escapeHtml(o.payment_method || "qris_dana")}
                </div>
                <div class="hv-admin-muted">
                  Gmail Tujuan: <strong>${escapeHtml(o.buyer_gmail || "-")}</strong>
                </div>
                <div class="hv-admin-muted">
                  No. WA: <strong>${escapeHtml(o.buyer_phone || "-")}</strong>
                  ${waPhone ? `• <a href="https://wa.me/${waPhone}?text=${waText}" target="_blank" rel="noopener noreferrer">Chat WA Pembeli</a>` : ""}
                </div>
                ${
                  o.payment_proof_url
                    ? `<div class="hv-admin-muted"><a href="${escapeHtml(o.payment_proof_url)}" target="_blank" rel="noopener noreferrer">Lihat Bukti Transfer &rarr;</a></div>`
                    : ""
                }
              </div>
              <div class="hv-admin-row">
                ${
                  isPending
                    ? `<button type="button" class="hv-admin-btn hv-btn-primary" data-order-confirm="${o.id}">Konfirmasi</button>
                       <button type="button" class="hv-admin-btn hv-btn-danger" data-order-reject="${o.id}">Tolak</button>`
                    : `<button type="button" class="hv-admin-btn hv-btn-secondary" data-order-reset="${o.id}">Set Menunggu</button>`
                }
              </div>
            </div>
          `;
        })
        .join("");

      if (msgEl) msgEl.textContent = `Total pesanan: ${orders.length}`;
    } catch (err) {
      listEl.innerHTML = '<p class="hv-admin-muted">Gagal memuat daftar pesanan.</p>';
      if (msgEl) msgEl.textContent = err.message;
    }
  }

  listEl.addEventListener("click", async (e) => {
    const confirmId = e.target.dataset.orderConfirm;
    const rejectId = e.target.dataset.orderReject;
    const resetId = e.target.dataset.orderReset;

    const targetId = confirmId || rejectId || resetId;
    if (!targetId) return;

    const nextStatus = confirmId
      ? "dikonfirmasi"
      : rejectId
      ? "ditolak"
      : "menunggu_konfirmasi_admin";

    try {
      service = service || (await getService());
      if (msgEl) msgEl.textContent = "Memperbarui status pesanan...";
      await service.updateOrderStatus(targetId, nextStatus);
      await loadOrders();
      if (msgEl) msgEl.textContent = `Status pesanan diperbarui menjadi: ${nextStatus}.`;
    } catch (err) {
      if (msgEl) msgEl.textContent = err.message;
    }
  });

  await loadOrders();
}

function bootAdmin() {
  initAuth();
  initTabs();
  initAnnouncement();
  initTokoAnnouncement();
  initProducts();
  initReviews();
  initOrders();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootAdmin);
} else {
  bootAdmin();
}
