const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

async function http(path, opts = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    ...opts,
  });
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const data = await res.json();
      if (typeof data?.detail === "string") msg = data.detail;
    } catch {}
    throw new Error(msg);
  }
  // Some endpoints might return empty; handle gracefully
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export const api = {
  listItems: () => http("/items"),
  activeLoans: () => http("/loans/active"),
  createUser: (payload) => http("/users", { method: "POST", body: JSON.stringify(payload) }),
  createItem: (payload) => http("/items", { method: "POST", body: JSON.stringify(payload) }),
  checkout: (payload) => http("/loans", { method: "POST", body: JSON.stringify(payload) }),
  returnLoan: (loanId, payload) =>
    http(`/loans/${loanId}/return`, { method: "POST", body: JSON.stringify(payload) }),
  deleteItem: (assetTag) =>
    http(`/items/${encodeURIComponent(assetTag)}`, { method: "DELETE" }),
};

export function isoLocalNowPlusDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  // input[type=datetime-local] expects "YYYY-MM-DDTHH:MM"
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}
