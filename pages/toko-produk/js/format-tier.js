export const TIER_KEYS = ["all", "junior", "beginner", "gold", "supreme"];
export const ROLE_KEYS = ["all", "exp", "gold lane", "jungle", "mid", "roam"];

export function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function formatMultilineText(str) {
  return escapeHtml(str ?? "").replace(/\r?\n/g, "<br>");
}

export function getTierByPrice(price) {
  const num = Number(price || 0);
  if (num <= 100000) return { key: "junior", label: "JUNIOR" };
  if (num <= 300000) return { key: "beginner", label: "BEGINNER" };
  if (num <= 500000) return { key: "gold", label: "GOLD" };
  return { key: "supreme", label: "SUPREME" };
}

export function matchRoleFilter(item, roleKey) {
  if (!roleKey || roleKey === "all") return true;
  const haystack = `${item?.name || ""} ${item?.description || ""} ${item?.category || ""}`.toLowerCase();
  return haystack.includes(roleKey.toLowerCase());
}
