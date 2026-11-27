import axios from "axios";

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
  if (typeof window !== "undefined") {
    if (token) sessionStorage.setItem("rcoc_access", token);
    else sessionStorage.removeItem("rcoc_access");
  }
}

export function getAccessToken() {
  if (accessToken) return accessToken;
  if (typeof window !== "undefined") {
    accessToken = sessionStorage.getItem("rcoc_access");
  }
  return accessToken;
}

export const apiClient = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing: Promise<string | null> | null = null;

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      refreshing ??= axios
        .post("/api/v1/auth/refresh", {}, { withCredentials: true })
        .then((r) => {
          const token = r.data?.data?.accessToken as string;
          setAccessToken(token);
          return token;
        })
        .catch(() => {
          setAccessToken(null);
          if (typeof window !== "undefined") {
            const seg = window.location.pathname.split("/")[1];
            const locale = seg === "ar" ? "ar" : "en";
            const onGateway =
              window.location.pathname === `/${locale}` ||
              window.location.pathname === `/${locale}/`;
            if (!onGateway) window.location.assign(`/${locale}`);
          }
          return null;
        })
        .finally(() => {
          refreshing = null;
        });
      const token = await refreshing;
      if (token) {
        original.headers.Authorization = `Bearer ${token}`;
        return apiClient(original);
      }
    }
    return Promise.reject(error);
  }
);