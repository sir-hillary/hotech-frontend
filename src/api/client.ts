import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Keep the HttpOnly session first-party via the production Vercel rewrites.
if (import.meta.env.PROD) {
  apiClient.interceptors.request.use((config) => {
    if (/^\/api\/(admin|crm)\//.test(config.url ?? "")) {
      config.baseURL = window.location.origin;
    }
    return config;
  });
}
