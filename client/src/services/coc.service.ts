import type { ApiResponse } from "@/types/api.types";
import type { OpenCocDetail } from "@/types/coc.types";
import { apiClient } from "./apiClient";

export const cocService = {
  getByNumber(cocNumber: string) {
    return apiClient
      .get<ApiResponse<OpenCocDetail>>(`/coc/${encodeURIComponent(cocNumber)}`)
      .then((r) => r.data.data);
  },
};