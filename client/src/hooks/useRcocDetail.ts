"use client";

import { useQuery } from "@tanstack/react-query";
import { rcocService } from "@/services/rcoc.service";

export function useRcocDetail(id: string) {
  return useQuery({
    queryKey: ["rcoc", id],
    queryFn: () => rcocService.get(id),
    enabled: Boolean(id),
  });
}