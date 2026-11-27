"use client";

import { useQuery } from "@tanstack/react-query";
import { rcocService } from "@/services/rcoc.service";

export function useRcocList(params: {
  status?: string;
  bucket?: string;
  q?: string;
  group?: string;
  segment?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["rcoc-list", params],
    queryFn: () => rcocService.list(params),
  });
}