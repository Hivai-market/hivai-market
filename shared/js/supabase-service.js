import * as ConfigModule from "./config.js";

const cfg =
  ConfigModule.CONFIG ||
  ConfigModule.config ||
  ConfigModule.siteConfig ||
  ConfigModule.default ||
  ConfigModule;

const SUPABASE_URL = cfg?.supabase?.url || cfg?.SUPABASE_URL || "";
const SUPABASE_ANON_KEY = cfg?.supabase?.anonKey || cfg?.SUPABASE_ANON_KEY || "";

function headers(prefer = "return=representation") {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    "Content-Type": "application/json",
    Prefer: prefer,
  };
}

function baseUrl(table, query = "") {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Konfigurasi Supabase (url / anonKey) di config.js belum terbaca.");
  }
  return `${SUPABASE_URL}/rest/v1/${table}${query ? `?${query}` : ""}`;
}

export async function getAnnouncementSetting() {
  const res = await fetch(
    baseUrl("settings", "key=eq.announcement&select=key,value"),
    { headers: headers() }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal memuat pengumuman (${res.status}): ${errText}`);
  }
  const rows = await res.json();
  if (!rows.length) {
    return { text: "", active: false };
  }
  try {
    const parsed = JSON.parse(rows[0].value);
    return {
      text: typeof parsed?.text === "string" ? parsed.text : "",
      active: Boolean(parsed?.active),
    };
  } catch {
    const raw = String(rows[0].value || "");
    return { text: raw, active: Boolean(raw.trim()) };
  }
}


export async function saveAnnouncementSetting(payload) {
  const body = [
    {
      key: "announcement",
      value: JSON.stringify(payload),
    },
  ];
  const res = await fetch(baseUrl("settings", "on_conflict=key"), {
    method: "POST",
    headers: headers("resolution=merge-duplicates,return=representation"),
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal menyimpan pengumuman (${res.status}): ${errText}`);
  }
  return await res.json();
}
export async function getTokoAnnouncementSetting() {
  const res = await fetch(
    baseUrl("settings", "key=eq.announcement_toko&select=key,value"),
    { headers: headers() }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal memuat pengumuman toko (${res.status}): ${errText}`);
  }
  const rows = await res.json();
  if (!rows.length) {
    return { text: "", active: false };
  }
  try {
    const parsed = JSON.parse(rows[0].value);
    return {
      text: typeof parsed?.text === "string" ? parsed.text : "",
      active: Boolean(parsed?.active),
    };
  } catch {
    const raw = String(rows[0].value || "");
    return { text: raw, active: Boolean(raw.trim()) };
  }
}

export async function saveTokoAnnouncementSetting(payload) {
  const body = [
    {
      key: "announcement_toko",
      value: JSON.stringify(payload),
    },
  ];
  const res = await fetch(baseUrl("settings", "on_conflict=key"), {
    method: "POST",
    headers: headers("resolution=merge-duplicates,return=representation"),
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal menyimpan pengumuman toko (${res.status}): ${errText}`);
  }
  return await res.json();
}

export async function fetchProducts() {
  const res = await fetch(
    baseUrl(
      "products",
      "select=id,name,category,price,stock,description,image_url,seller_phone,created_at&order=id.desc"
    ),
    { headers: headers() }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal memuat produk (${res.status}): ${errText}`);
  }
  return await res.json();
}

export async function createProduct(item) {
  const res = await fetch(baseUrl("products"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify([item]),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal menambah produk (${res.status}): ${errText}`);
  }
  return await res.json();
}

export async function updateProduct(id, item) {
  if (!id) {
    throw new Error("ID produk tidak ditemukan untuk diperbarui.");
  }
  const res = await fetch(baseUrl("products", `id=eq.${encodeURIComponent(id)}`), {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify(item),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal memperbarui produk (${res.status}): ${errText}`);
  }
  return await res.json();
}


export async function deleteProduct(id) {
  const res = await fetch(baseUrl("products", `id=eq.${encodeURIComponent(id)}`), {
    method: "DELETE",
    headers: headers("return=minimal"),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal menghapus produk (${res.status}): ${errText}`);
  }
}

export async function fetchReviews() {
  const res = await fetch(
    baseUrl(
      "reviews",
      "select=id,nama_pembeli,rating,komentar,produk_id,created_at&order=id.desc"
    ),
    { headers: headers() }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal memuat ulasan (${res.status}): ${errText}`);
  }
  return await res.json();
}

export async function deleteReview(id) {
  const res = await fetch(baseUrl("reviews", `id=eq.${encodeURIComponent(id)}`), {
    method: "DELETE",
    headers: headers("return=minimal"),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal menghapus ulasan (${res.status}): ${errText}`);
  }
}
export async function submitQrisDanaOrder({
  orderCode,
  productId,
  productName,
  price,
  buyerGmail,
  buyerPhone,
  proofFile
}) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Konfigurasi SUPABASE_URL atau SUPABASE_ANON_KEY belum terbaca.");
  }

  const fileExt = (proofFile.name.split(".").pop() || "jpg").toLowerCase();
  const filePath = `${orderCode}.${fileExt}`;

  // 1. Upload bukti transfer ke Supabase Storage REST API (bucket: payment-proofs)
  const uploadUrl = `${SUPABASE_URL.replace(/\/+$/, "")}/storage/v1/object/payment-proofs/${encodeURIComponent(filePath)}`;
  const uploadRes = await fetch(uploadUrl, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": proofFile.type || "application/octet-stream",
      "x-upsert": "false"
    },
    body: proofFile
  });

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    throw new Error(`Upload bukti gagal (${uploadRes.status}): ${errText}`);
  }

  const paymentProofUrl = `${SUPABASE_URL.replace(/\/+$/, "")}/storage/v1/object/public/payment-proofs/${encodeURIComponent(filePath)}`;

  // 2. Insert data pesanan ke tabel orders via REST API
  const insertUrl = `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/orders`;
  const insertRes = await fetch(insertUrl, {
    method: "POST",
    headers: headers("return=representation"),
    body: JSON.stringify([
      {
        order_code: orderCode,
        product_id: String(productId),
        product_name: productName,
        price: Number(price) || 0,
        payment_method: "qris_dana",
        buyer_gmail: buyerGmail,
        buyer_phone: buyerPhone,
        payment_proof_url: paymentProofUrl,
        status: "menunggu_konfirmasi_admin"
      }
    ])
  });

  if (!insertRes.ok) {
    const errText = await insertRes.text();
    throw new Error(`Simpan order gagal (${insertRes.status}): ${errText}`);
  }

  const createdRows = await insertRes.json();
  return {
    orderCode,
    paymentProofUrl,
    order: createdRows?.[0] || null
  };
    }
      
export async function fetchOrders() {
  const res = await fetch(
    baseUrl(
      "orders",
      "select=id,order_code,product_id,product_name,price,payment_method,buyer_gmail,buyer_phone,payment_proof_url,status,created_at&order=id.desc"
    ),
    { headers: headers() }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal memuat pesanan (${res.status}): ${errText}`);
  }
  return await res.json();
}

export async function updateOrderStatus(id, status) {
  if (!id) {
    throw new Error("ID pesanan tidak ditemukan.");
  }
  const res = await fetch(baseUrl("orders", `id=eq.${encodeURIComponent(id)}`), {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal memperbarui status pesanan (${res.status}): ${errText}`);
  }
  return await res.json();
      }
