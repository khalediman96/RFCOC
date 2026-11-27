import type { ApiResponse } from "@/types/api.types";
import type { AuthUser, GatewayPersona } from "@/types/auth.types";
import { apiClient, setAccessToken } from "./apiClient";

function setSessionCookie(user: AuthUser) {
  const value = encodeURIComponent(
    JSON.stringify({ role: user.role, sector: user.sector, personaId: user.personaId })
  );
  document.cookie = `rcoc_session=${value}; path=/; max-age=604800; samesite=lax`;
}

export const authService = {
  async personas() {
    const { data } = await apiClient.get<ApiResponse<GatewayPersona[]>>("/auth/personas");
    return data.data;
  },

  async gatewayLogin(personaId: string) {
    const { data } = await apiClient.post<ApiResponse<{ accessToken: string; user: AuthUser }>>(
      "/auth/gateway",
      { personaId }
    );
    setAccessToken(data.data.accessToken);
    setSessionCookie(data.data.user);
    return data.data.user;
  },

  async me() {
    const { data } = await apiClient.get<ApiResponse<AuthUser>>("/auth/me");
    return data.data;
  },

  async logout() {
    await apiClient.post("/auth/logout");
    setAccessToken(null);
    document.cookie = "rcoc_session=; path=/; max-age=0";
  },
};