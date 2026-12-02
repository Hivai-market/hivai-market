const ADMIN_ACCESS_CODE = "hivai2026";
const COMPLAINTS_STORAGE_KEY = "hv_complaints_data";

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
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

function initTabs() {
  const buttons = document.querySelectorAll(".hv-tab-btn");
  const contents = document.querySelectorAll(".hv-tab-content");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      buttons.forEach((b) => b.classList.toggle("active", b === btn));
      contents.forEach((c) => c.classList.toggle("active", c.id === `tab-${target}`));
    });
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
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", async () => {
      try {
        service = service || (await getService());
        textEl.value = "";
        activeEl.checked = false;
        await service.saveAnnouncementSetting({ text: "", active: false });
        if (statusEl) statusEl.textContent = "Pengumuman direset di Supabase.";
      } catch (err) {
        if (statusEl) statusEl.textContent = err.message;
      }
    });
  }
}

async function initProducts() {
  const form = document.getElementById("hvProductForm");
  const idEl = document.getElementById("hvProductId");
  const nameEl = document.getElementById("hvProductName");
  const priceEl = document.getElementById("hvProductPrice");
  const stockEl = document.getElementById("hvProductStock");
  const statusEl = document.getElementById("hvProductStatus");
  const clearBtn = document.getElementById("hvClearProductBtn");
  const listEl = document.getElementById("hvProductList");
  const msgEl = document.getElementById("hvProductStatusMsg");

  if (!form || !listEl) return;

  let service = null;
  let cachedProducts = [];

  function renderList(items) {
    if (!items.length) {
      listEl.innerHTML = '<p class="hv-admin-muted">Belum ada produk di tabel products.</p>';
      return;
    }

    listEl.innerHTML = items
      .map(
        (item) => `
      <div class="hv-admin-item">
        <div>
          <strong>${item.name || "-"}</strong>
          <div class="hv-admin-muted">${formatRupiah(item.price)} • Stok: ${Number(item.stock || 0)} • ${item.category || "umum"}</div>
        </div>
        <div class="hv-admin-row">
          <button type="button" class="hv-admin-btn hv-btn-secondary" data-edit="${item.id}">Edit</button>
          <button type="button" class="hv-admin-btn hv-btn-danger" data-del="${item.id}">Hapus</button>
        </div>
      </div>
    `
      )
      .join("");
  }

  async function loadProducts() {
    try {
      service = service || (await getService());
      if (msgEl) msgEl.textContent = "Memuat stok produk dari Supabase...";
      cachedProducts = await service.fetchProducts();
      renderList(cachedProducts);
      if (msgEl) msgEl.textContent = `Total produk: ${cachedProducts.length}`;
    } catch (err) {
      listEl.innerHTML = '<p class="hv-admin-muted">Gagal memuat produk.</p>';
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
      category: statusEl ? statusEl.value : "akun",
    };

    try {
      service = service || (await getService());
      if (msgEl) msgEl.textContent = "Menyimpan produk ke Supabase...";
      if (existingId) {
        await service.updateProduct(existingId, payload);
        if (msgEl) msgEl.textContent = "Produk diperbarui di Supabase.";
      } else {
        await service.createProduct({
          ...payload,
          created_at: new Date().toISOString(),
        });
        if (msgEl) msgEl.textContent = "Produk baru ditambahkan ke Supabase.";
      }

      form.reset();
      idEl.value = "";
      await loadProducts();
    } catch (err) {
      if (msgEl) msgEl.textContent = err.message;
    }
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      form.reset();
      idEl.value = "";
      if (msgEl) msgEl.textContent = "";
    });
  }

  listEl.addEventListener("click", async (e) => {
    const editId = e.target.dataset.edit;
    const delId = e.target.dataset.del;

    if (editId) {
      const target = cachedProducts.find((x) => String(x.id) === String(editId));
      if (!target) return;
      idEl.value = target.id;
      nameEl.value = target.name || "";
      priceEl.value = target.price ?? 0;
      stockEl.value = target.stock ?? 0;
      if (statusEl && target.category) statusEl.value = target.category;
      window.scrollTo({ top: 0, behavior: "smooth" });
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
  });

  await loadProducts();
}

function initComplaints() {
  const listEl = document.getElementById("hvComplaintList");
  const msgEl = document.getElementById("hvComplaintStatusMsg");
  if (!listEl) return;

  function readComplaints() {
    try {
      return JSON.parse(localStorage.getItem(COMPLAINTS_STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function writeComplaints(items) {
    localStorage.setItem(COMPLAINTS_STORAGE_KEY, JSON.stringify(items));
  }

  function render() {
    const items = readComplaints();
    if (!items.length) {
      listEl.innerHTML = '<p class="hv-admin-muted">Belum ada pengaduan masuk.</p>';
      return;
    }

    listEl.innerHTML = items
      .map(
        (c) => `
      <div class="hv-admin-item">
        <div>
          <strong>${c.title || "Pengaduan"}</strong>
          <div class="hv-admin-muted">${c.detail || ""}</div>
          <div class="hv-admin-muted">Status: ${c.status || "baru"}</div>
        </div>
        <div class="hv-admin-row">
          <button type="button" class="hv-admin-btn hv-btn-secondary" data-comp-status="diproses" data-id="${c.id}">Proses</button>
          <button type="button" class="hv-admin-btn hv-btn-primary" data-comp-status="selesai" data-id="${c.id}">Selesai</button>
        </div>
      </div>
    `
      )
      .join("");
  }

  listEl.addEventListener("click", (e) => {
    const id = e.target.dataset.id;
    const nextStatus = e.target.dataset.compStatus;
    if (!id || !nextStatus) return;

    const updated = readComplaints().map((c) => (c.id === id ? { ...c, status: nextStatus } : c));
    writeComplaints(updated);
    render();
    if (msgEl) msgEl.textContent = `Status pengaduan diubah ke "${nextStatus}".`;
  });

  render();
}

function bootAdmin() {
  initAuth();
  initTabs();
  initComplaints();
  initAnnouncement();
  initProducts();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootAdmin);
} else {
  bootAdmin();
}
