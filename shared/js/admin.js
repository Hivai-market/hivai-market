const ADMIN_ACCESS_CODE = "hivai2026";
const STORAGE_KEYS = {
  announcement: "hv_announcement_data",
  products: "hv_products_data",
  complaints: "hv_complaints_data",
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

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
    if (input.value.trim() === ADMIN_ACCESS_CODE) {
      sessionStorage.setItem("hv_admin_auth", "1");
      msg.textContent = "";
      gate.classList.add("hidden");
      panel.classList.remove("hidden");
    } else {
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

function initAnnouncement() {
  const form = document.getElementById("hvAnnouncementForm");
  const textEl = document.getElementById("hvAnnouncementText");
  const activeEl = document.getElementById("hvAnnouncementActive");
  const resetBtn = document.getElementById("hvResetAnnouncementBtn");
  const statusEl = document.getElementById("hvAnnouncementStatus");

  if (!form || !textEl || !activeEl) return;

  const saved = readStorage(STORAGE_KEYS.announcement, {
    text: "Selamat datang di Hivai Market — Transaksi aman & terstruktur.",
    active: true,
  });

  textEl.value = saved.text || "";
  activeEl.checked = Boolean(saved.active);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const payload = {
      text: textEl.value.trim(),
      active: activeEl.checked,
      updatedAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.announcement, payload);
    if (statusEl) statusEl.textContent = "Pengumuman tersimpan.";
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      textEl.value = "";
      activeEl.checked = false;
      writeStorage(STORAGE_KEYS.announcement, { text: "", active: false });
      if (statusEl) statusEl.textContent = "Pengumuman direset.";
    });
  }
}

function initProducts() {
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

  function renderList() {
    const items = readStorage(STORAGE_KEYS.products, []);
    if (!items.length) {
      listEl.innerHTML = '<p class="hv-admin-muted">Belum ada produk tersimpan.</p>';
      return;
    }

    listEl.innerHTML = items
      .map(
        (item) => `
      <div class="hv-admin-item">
        <div>
          <strong>${item.name}</strong>
          <div class="hv-admin-muted">${formatRupiah(item.price)} • Stok: ${item.stock} • Status: ${item.status}</div>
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

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const items = readStorage(STORAGE_KEYS.products, []);
    const existingId = idEl.value.trim();

    const dataItem = {
      id: existingId || "prd_" + Date.now(),
      name: nameEl.value.trim(),
      price: Number(priceEl.value || 0),
      stock: Number(stockEl.value || 0),
      status: statusEl.value,
    };

    const nextItems = existingId
      ? items.map((x) => (x.id === existingId ? dataItem : x))
      : [dataItem, ...items];

    writeStorage(STORAGE_KEYS.products, nextItems);
    form.reset();
    idEl.value = "";
    renderList();
    if (msgEl) msgEl.textContent = existingId ? "Produk diperbarui." : "Produk ditambahkan.";
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      form.reset();
      idEl.value = "";
      if (msgEl) msgEl.textContent = "";
    });
  }

  listEl.addEventListener("click", (e) => {
    const editId = e.target.dataset.edit;
    const delId = e.target.dataset.del;
    const items = readStorage(STORAGE_KEYS.products, []);

    if (editId) {
      const target = items.find((x) => x.id === editId);
      if (!target) return;
      idEl.value = target.id;
      nameEl.value = target.name;
      priceEl.value = target.price;
      stockEl.value = target.stock;
      statusEl.value = target.status;
    }

    if (delId) {
      const filtered = items.filter((x) => x.id !== delId);
      writeStorage(STORAGE_KEYS.products, filtered);
      renderList();
      if (msgEl) msgEl.textContent = "Produk dihapus.";
    }
  });

  renderList();
}

function initComplaints() {
  const listEl = document.getElementById("hvComplaintList");
  const msgEl = document.getElementById("hvComplaintStatusMsg");
  if (!listEl) return;

  function render() {
    const items = readStorage(STORAGE_KEYS.complaints, []);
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

    const items = readStorage(STORAGE_KEYS.complaints, []);
    const updated = items.map((c) => (c.id === id ? { ...c, status: nextStatus } : c));
    writeStorage(STORAGE_KEYS.complaints, updated);
    render();
    if (msgEl) msgEl.textContent = `Status pengaduan diubah ke "${nextStatus}".`;
  });

  render();
}

document.addEventListener("DOMContentLoaded", () => {
  initAuth();
  initTabs();
  initAnnouncement();
  initProducts();
  initComplaints();
});
