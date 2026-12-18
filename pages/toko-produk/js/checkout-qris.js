import { submitQrisDanaOrder } from "../../../shared/js/supabase-service.js";
import { escapeHtml, formatRupiah } from "./format-tier.js";
import {
  getQrisPaidConfirmed,
  openProductDetailModal,
  setQrisPaidConfirmed
} from "./modal.js";

export function renderCheckoutMethodStep(item) {
  const body = document.getElementById("hvTokoModalBody");
  if (!body) return;

  setQrisPaidConfirmed(false);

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
        src="./assets/qris-dana.jpg"
        alt="QRIS DANA Hivai Market"
        class="hv-qris-img"
      />
      <button type="button" id="hvBtnConfirmQris" class="hv-btn-co-primary">
        Saya Sudah Bayar via QRIS DANA
      </button>

      <div id="hvGmailChatBox" class="hv-gmail-box" hidden>
        <p class="hv-gmail-status">Status: <strong>Menunggu Konfirmasi Admin</strong></p>
        <p class="hv-gmail-hint">Lengkapi data di bawah agar admin bisa memverifikasi pembayaran dan memproses pemindahan akun:</p>

        <label class="hv-co-label" for="hvBuyerGmailInput">Gmail Tujuan Pemindahan Akun</label>
        <input
          type="email"
          id="hvBuyerGmailInput"
          class="hv-co-input"
          placeholder="contoh: akunbaru@gmail.com"
          required
        />

        <label class="hv-co-label" for="hvBuyerPhoneInput">Nomor HP / WhatsApp Aktif</label>
        <input
          type="tel"
          id="hvBuyerPhoneInput"
          class="hv-co-input"
          placeholder="contoh: 081234567890"
          required
        />

        <label class="hv-co-label" for="hvPaymentProofInput">Upload Bukti Transfer (JPG/PNG/WEBP)</label>
        <input
          type="file"
          id="hvPaymentProofInput"
          class="hv-co-input"
          accept="image/png,image/jpeg,image/webp"
          required
        />

        <button type="button" id="hvBtnSubmitGmailOrder" class="hv-btn-co-primary">
          Kirim Bukti &amp; Data Pesanan
        </button>

        <div id="hvGmailOrderResult" class="hv-order-result" hidden></div>
      </div>
    </div>
  `;

  document.getElementById("hvBtnBackDetail")?.addEventListener("click", () => {
    openProductDetailModal(item.id);
  });

  document.getElementById("hvBtnConfirmQris")?.addEventListener("click", () => {
    setQrisPaidConfirmed(true);
    const gmailBox = document.getElementById("hvGmailChatBox");
    const confirmBtn = document.getElementById("hvBtnConfirmQris");
    if (confirmBtn) {
      confirmBtn.disabled = true;
      confirmBtn.textContent = "Menunggu Konfirmasi Admin...";
    }
    if (gmailBox) {
      gmailBox.hidden = false;
      gmailBox.classList.remove("hidden");
      document.getElementById("hvBuyerGmailInput")?.focus();
    }
  });

  document.getElementById("hvBtnSubmitGmailOrder")?.addEventListener("click", async () => {
    if (!getQrisPaidConfirmed()) return;

    const submitBtn = document.getElementById("hvBtnSubmitGmailOrder");
    const inputEl = document.getElementById("hvBuyerGmailInput");
    const phoneEl = document.getElementById("hvBuyerPhoneInput");
    const proofEl = document.getElementById("hvPaymentProofInput");
    const resultEl = document.getElementById("hvGmailOrderResult");

    const gmailVal = (inputEl?.value || "").trim();
    const rawPhone = (phoneEl?.value || "").trim();
    const proofFile = proofEl?.files?.[0];

    const showError = (msg) => {
      if (resultEl) {
        resultEl.hidden = false;
        resultEl.classList.remove("hidden");
        resultEl.textContent = msg;
      }
    };

    if (!gmailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gmailVal)) {
      showError("Masukkan alamat Gmail yang valid terlebih dahulu.");
      return;
    }

    const digitsOnly = rawPhone.replace(/\D/g, "");
    if (!digitsOnly || digitsOnly.length < 9) {
      showError("Masukkan nomor HP / WhatsApp aktif yang valid terlebih dahulu.");
      return;
    }

    if (!proofFile) {
      showError("Lampirkan gambar bukti transfer terlebih dahulu.");
      return;
    }

    const cleanPhone = digitsOnly.startsWith("0") ? "62" + digitsOnly.slice(1) : digitsOnly;
    const orderCode = `HV-${Date.now()}`;
    const fileExt = (proofFile.name.split(".").pop() || "jpg").toLowerCase();
    const filePath = `${orderCode}.${fileExt}`;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Mengunggah & Menyimpan...";
    }

        try {
      const { paymentProofUrl } = await submitQrisDanaOrder({
        orderCode,
        productId: item.id,
        productName: item.name || item.title || "-",
        price: Number(item.price) || 0,
        buyerGmail: gmailVal,
        buyerPhone: cleanPhone,
        proofFile
      });

      if (submitBtn) {
        submitBtn.textContent = "Pesanan Terkirim ✓";
      }

            if (resultEl) {
        resultEl.hidden = false;
        resultEl.classList.remove("hidden");
        resultEl.innerHTML = `
          <strong>Pesanan tercatat — Menunggu Konfirmasi Admin</strong><br />
          <span>Kode Order: <strong>${escapeHtml(orderCode)}</strong></span><br />
          <span>Produk: ${escapeHtml(item.name || "-")} (${escapeHtml(formatRupiah(item.price))})</span><br />
          <span>Gmail Tujuan: ${escapeHtml(gmailVal)} | No. WA: ${escapeHtml(cleanPhone)}</span><br />
          <span>Bukti TF: <a href="${escapeHtml(paymentProofUrl)}" target="_blank" rel="noopener noreferrer">Lihat Bukti</a></span>
        `;
      }
    } catch (err) {
      console.error("Error submit order:", err);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Kirim Bukti & Data Pesanan";
      }
      showError("Gagal mengirim pesanan: " + (err?.message || "Cek koneksi/Supabase."));
    }
  });
}
