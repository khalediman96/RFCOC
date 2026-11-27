import type { ApiResponse } from "@/types/api.types";
import { apiClient } from "./apiClient";

export interface AppNotification {
  _id: string;
  code: string;
  title: string;
  body: string;
  readAt?: string | null;
  createdAt: string;
}

export const notificationService = {
  list() {
    return apiClient
      .get<ApiResponse<AppNotification[]>>("/notifications")
      .then((r) => r.data.data);
  },
  markRead(id: string) {
    return apiClient.post(`/notifications/${id}/read`);
  },
};