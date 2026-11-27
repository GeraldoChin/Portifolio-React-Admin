export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

export async function adminFetch(url, options = {}) {
  const token = sessionStorage.getItem("portfolio_admin_token");
  const headers = new Headers(options.headers || {});
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(url, { ...options, headers });
  if (response.status === 401) {
    sessionStorage.removeItem("portfolio_admin_token");
    window.location.assign("/admin");
  }
  return response;
}

export async function publicFetch(path, options) {
  return fetch(`${API_BASE_URL}${path}`, options);
}
