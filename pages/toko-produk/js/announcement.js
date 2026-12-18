import { fetchProducts } from "../../../shared/js/supabase-service.js";
import { getTokoAnnouncementSetting } from "../../shared/js/supabase-service.js";

let tokoAnnouncementTypingTimer = null;

export function renderTokoAnnouncement(announcement) {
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

export async function loadTokoAnnouncement() {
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
