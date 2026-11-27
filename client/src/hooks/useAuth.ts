"use client";

import { useQuery } from "@tanstack/react-query";
import { authService } from "@/services/auth.service";
import { getAccessToken } from "@/services/apiClient";
import type { AuthUser } from "@/types/auth.types";

export function useAuth() {
  const enabled = Boolean(getAccessToken());
  const query = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => authService.me(),
    enabled,
    retry: false,
  });

  const user = query.data as AuthUser | undefined;
  const permissions = user?.permissions ?? [];

  return {
    user,
    isLoading: query.isLoading,
    canCreate: permissions.includes("RCOC.Create"),
    canApproveBA: permissions.includes("RCOC.Decide.BA"),
    canReassign: permissions.includes("RCOC.Reassign"),
    canPickAP: permissions.includes("RCOC.Decide.AP"),
    canForceRelease: permissions.includes("RCOC.ForceRelease.AP"),
  };
}