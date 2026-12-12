function normalizeApiBaseUrl(rawUrl) {
  const trimmed = (rawUrl || "").trim().replace(/\/+$/, "");
  if (!trimmed) return "/api";
  if (/^https?:\/\//i.test(trimmed)) {
    const parsed = new URL(trimmed);
    if (!parsed.pathname || parsed.pathname === "/") {
      return `${trimmed}/api`;
    }
  }
  return trimmed;
}

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

export const BACKEND_ORIGIN = /^https?:\/\//i.test(API_BASE_URL)
  ? new URL(API_BASE_URL).origin
  : "";

export const INLINE_SVG_FALLBACK =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><rect width="600" height="800" fill="#F6F5F2"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#9A7B4F" font-family="Georgia, serif" font-size="28" letter-spacing="8">VELORA</text></svg>`
  );

export function resolveImageUrl(path) {
  if (!path || typeof path !== "string") {
    return "/images/prod-structured-tote.jpg";
  }
  const trimmed = path.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return BACKEND_ORIGIN ? `${BACKEND_ORIGIN}${normalized}` : normalized;
}

export const FALLBACK_PRODUCT_IMAGE = "/images/prod-structured-tote.jpg";

export const TOKEN_KEY = "velora_user_token";
export const ADMIN_TOKEN_KEY = "velora_admin_token";

async function request(path, options = {}) {
  const { auth = "none", body, headers = {}, ...rest } = options;

  const finalHeaders = { ...headers };
  if (body !== undefined && !(body instanceof FormData)) {
    finalHeaders["Content-Type"] = "application/json";
  }

  if (auth === "user") {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  } else if (auth === "admin") {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: finalHeaders,
    body: body !== undefined && !(body instanceof FormData) ? JSON.stringify(body) : body,
  });

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  let data = null;
  if (contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    const textBody = await response.text().catch(() => "");
    if (textBody.trim().startsWith("<!doctype") || textBody.trim().startsWith("<html")) {
      throw new Error(
        "Backend API endpoint returned HTML instead of JSON. Ensure VITE_API_BASE_URL points to your live FastAPI backend."
      );
    }
  }

  if (!response.ok) {
    const message = data?.detail || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Catalog
  getCategories: () => request("/categories"),
  getProducts: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") {
        searchParams.set(k, String(v));
      }
    });
    const qs = searchParams.toString();
    return request(`/products${qs ? `?${qs}` : ""}`);
  },
  getProductDetail: (slugOrId) => request(`/products/${slugOrId}`),
  subscribeNewsletter: (email) =>
    request("/newsletter/subscribe", { method: "POST", body: { email } }),

  // User Auth & Profile
  register: (payload) => request("/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  getProfile: () => request("/auth/me", { auth: "user" }),
  updateProfile: (payload) => request("/auth/me", { method: "PUT", auth: "user", body: payload }),
  getAddresses: () => request("/auth/addresses", { auth: "user" }),
  createAddress: (payload) => request("/auth/addresses", { method: "POST", auth: "user", body: payload }),
  deleteAddress: (id) => request(`/auth/addresses/${id}`, { method: "DELETE", auth: "user" }),

  // Cart
  getCart: () => request("/cart", { auth: "user" }),
  addCartItem: (payload) => request("/cart/items", { method: "POST", auth: "user", body: payload }),
  updateCartItem: (itemId, quantity) =>
    request(`/cart/items/${itemId}`, { method: "PUT", auth: "user", body: { quantity } }),
  removeCartItem: (itemId) => request(`/cart/items/${itemId}`, { method: "DELETE", auth: "user" }),
  clearCart: () => request("/cart", { method: "DELETE", auth: "user" }),

  // Orders
  checkout: (payload) => request("/orders/checkout", { method: "POST", auth: "user", body: payload }),
  getMyOrders: () => request("/orders", { auth: "user" }),
  getOrderDetail: (orderId) => request(`/orders/${orderId}`, { auth: "user" }),
  cancelOrder: (orderId) => request(`/orders/${orderId}/cancel`, { method: "POST", auth: "user" }),

  // Admin
  adminLogin: (payload) => request("/auth/admin/login", { method: "POST", body: payload }),
  getAdminProfile: () => request("/auth/admin/me", { auth: "admin" }),
  getAdminOverview: () => request("/admin/overview", { auth: "admin" }),
  getAdminProducts: () => request("/admin/products", { auth: "admin" }),
  createAdminProduct: (payload) =>
    request("/admin/products", { method: "POST", auth: "admin", body: payload }),
  updateAdminProduct: (id, payload) =>
    request(`/admin/products/${id}`, { method: "PUT", auth: "admin", body: payload }),
  deleteAdminProduct: (id) => request(`/admin/products/${id}`, { method: "DELETE", auth: "admin" }),
  getAdminCategories: () => request("/admin/categories", { auth: "admin" }),
  createAdminCategory: (payload) =>
    request("/admin/categories", { method: "POST", auth: "admin", body: payload }),
  updateAdminCategory: (id, payload) =>
    request(`/admin/categories/${id}`, { method: "PUT", auth: "admin", body: payload }),
  deleteAdminCategory: (id) => request(`/admin/categories/${id}`, { method: "DELETE", auth: "admin" }),
  getAdminCustomers: () => request("/admin/customers", { auth: "admin" }),
  getAdminOrders: (statusFilter = "") =>
    request(`/admin/orders${statusFilter ? `?status=${statusFilter}` : ""}`, { auth: "admin" }),
  updateAdminOrderStatus: (orderId, statusValue) =>
    request(`/admin/orders/${orderId}/status`, {
      method: "PUT",
      auth: "admin",
      body: { status: statusValue },
    }),
};
