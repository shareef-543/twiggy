const TOKEN_KEY = "twiggy_genie_token";
const USER_KEY = "twiggy_genie_user";
const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

function apiUrl(path) {
  return `${API_BASE_URL}${path}`;
}

export function getStoredAuth() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    return {
      token: token || null,
      user: rawUser ? JSON.parse(rawUser) : null,
    };
  } catch {
    return { token: null, user: null };
  }
}

export function setStoredAuth(token, user) {
  if (token && user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}

async function request(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(apiUrl(path), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.details = payload?.error?.details;
    throw error;
  }

  return payload;
}

export async function fetchAllRestaurants({ city, cuisine, isOpen } = {}) {
  const buildParams = (page) => {
    const params = new URLSearchParams({ limit: "100", page: String(page) });
    if (city && city !== "All cities") params.set("city", city);
    if (cuisine && cuisine !== "All cuisines") params.set("cuisine", cuisine);
    if (isOpen === true) params.set("isOpen", "true");
    if (isOpen === false) params.set("isOpen", "false");
    return params.toString();
  };

  const firstPage = await request(`/api/restaurants?${buildParams(1)}`);
  const items = [...(firstPage.items || [])];
  const totalPages = firstPage.pagination?.pages || 1;

  if (totalPages > 1) {
    const rest = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) =>
        request(`/api/restaurants?${buildParams(i + 2)}`),
      ),
    );
    for (const pageData of rest) {
      items.push(...(pageData.items || []));
    }
  }

  return items;
}

export async function fetchRestaurantMenu(id) {
  const data = await request(`/api/restaurants/${encodeURIComponent(id)}/menu`);
  return data.restaurant;
}

export async function fetchDishes(filters = {}) {
  const params = new URLSearchParams();
  params.set("page", String(filters.page || 1));
  params.set("limit", String(filters.limit || 24));

  if (filters.city && filters.city !== "All cities") params.set("city", filters.city);
  if (filters.cuisine && filters.cuisine !== "All cuisines") params.set("cuisine", filters.cuisine);
  if (filters.restaurantId) params.set("restaurantId", filters.restaurantId);
  if (filters.diet && filters.diet !== "all") params.set("diet", filters.diet);
  if (filters.jainFriendly) params.set("jainFriendly", "true");
  if (filters.allergens?.length) params.set("allergens", filters.allergens.join(","));
  if (filters.spiceLevel) params.set("spiceLevel", String(filters.spiceLevel));
  if (filters.maxPrice) params.set("maxPrice", String(filters.maxPrice));
  if (filters.rating) params.set("rating", String(filters.rating));
  if (filters.q?.trim()) params.set("q", filters.q.trim());

  return request(`/api/dishes/filter?${params.toString()}`);
}

export function registerUser(payload) {
  return request("/api/users/register", { method: "POST", body: payload });
}

export function loginUser(payload) {
  return request("/api/users/login", { method: "POST", body: payload });
}

export function fetchUserPreferences(userId, token) {
  return request(`/api/users/${userId}/preferences`, { token });
}

export function saveUserPreference(userId, preference, token, existingId) {
  if (existingId) {
    return request(`/api/users/${userId}/preferences`, {
      method: "PUT",
      body: { id: existingId, ...preference },
      token,
    });
  }
  return request(`/api/users/${userId}/preferences`, {
    method: "POST",
    body: preference,
    token,
  });
}

export function fetchCart(userId, token) {
  return request(`/api/cart/${userId}`, { token });
}

export function addToCart(payload, token) {
  return request("/api/cart/add", { method: "POST", body: payload, token });
}

export function updateCartItem(payload, token) {
  return request("/api/cart/update", { method: "PUT", body: payload, token });
}

export function removeCartItem(itemId, token) {
  return request(`/api/cart/remove/${itemId}`, { method: "DELETE", token });
}

export function clearCart(userId, token) {
  return request(`/api/cart/clear/${userId}`, { method: "DELETE", token });
}

export function checkoutOrder(payload, token) {
  return request("/api/orders/checkout", { method: "POST", body: payload, token });
}

export function fetchUserOrders(userId, token) {
  return request(`/api/users/${userId}/orders`, { token });
}

export function confirmOrder(orderId, token) {
  return request(`/api/orders/${orderId}/confirm`, { method: "POST", token });
}

export function cancelOrder(orderId, token) {
  return request(`/api/orders/${orderId}/cancel`, { method: "POST", token });
}

export function fetchDeliveryEta(orderId, token) {
  return request(`/api/delivery/${orderId}/eta`, { token });
}

export function fetchDeliveryLocations() {
  return request("/api/delivery/locations");
}

export function fetchAiChat(prompt, city) {
  return request("/api/ai/chat", {
    method: "POST",
    body: { prompt, city },
  });
}
