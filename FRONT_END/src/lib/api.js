export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "");

const KUNCI_TOKEN = "warung_token";

export const tokenStore = {
  get: () => localStorage.getItem(KUNCI_TOKEN),
  set: (token) => localStorage.setItem(KUNCI_TOKEN, token),
  hapus: () => localStorage.removeItem(KUNCI_TOKEN),
};

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const pesanError = (body, status) => {
  if (body && body.message) {
    return Array.isArray(body.message) ? body.message.join(", ") : body.message;
  }
  if (status === 0) return "Tidak dapat terhubung ke server. Periksa koneksi Anda.";
  return "Terjadi kesalahan, silakan coba lagi.";
};

export async function request(path, { method = "GET", body, query } = {}) {
  const url = new URL(API_URL + path);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, value);
      }
    });
  }

  const headers = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, pesanError(null, 0));
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401 && token) {
      tokenStore.hapus();
      window.dispatchEvent(new Event("auth:logout"));
    }
    throw new ApiError(res.status, pesanError(data, res.status));
  }
  return data;
}

export const api = {
  get: (path, query) => request(path, { query }),
  post: (path, body) => request(path, { method: "POST", body }),
  patch: (path, body) => request(path, { method: "PATCH", body }),
  delete: (path) => request(path, { method: "DELETE" }),
};
