import type { ApiResponse } from "@/types/api.types";
import type { HouseholdSearchResult } from "@/types/household.types";
import { apiClient } from "./apiClient";

export const householdService = {
  search(q: string) {
    return apiClient
      .get<ApiResponse<HouseholdSearchResult>>("/households/search", { params: { q } })
      .then((r) => r.data.data);
  },
};