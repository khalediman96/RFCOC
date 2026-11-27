"use client";

import { useQuery } from "@tanstack/react-query";
import { cocService } from "@/services/coc.service";

export function useOpenCocDetail(cocNumber: string | undefined) {
  return useQuery({
    queryKey: ["open-coc", cocNumber],
    queryFn: () => cocService.getByNumber(cocNumber!),
    enabled: Boolean(cocNumber),
  });
}