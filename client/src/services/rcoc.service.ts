import type { ApiResponse, Paginated } from "@/types/api.types";
import type { RcocRequest } from "@/types/rcoc.types";
import { apiClient } from "./apiClient";

export const rcocService = {
  list(params: {
    status?: string;
    bucket?: string;
    q?: string;
    group?: string;
    segment?: string;
    page?: number;
    limit?: number;
  }) {
    return apiClient
      .get<ApiResponse<Paginated<RcocRequest>>>("/rcoc", { params })
      .then((r) => r.data.data);
  },
  get(id: string) {
    return apiClient.get<ApiResponse<RcocRequest>>(`/rcoc/${id}`).then((r) => r.data.data);
  },
  create(body: Record<string, unknown>) {
    return apiClient.post<ApiResponse<RcocRequest>>("/rcoc", body).then((r) => r.data.data);
  },
  update(id: string, body: Record<string, unknown>) {
    return apiClient.patch<ApiResponse<RcocRequest>>(`/rcoc/${id}`, body).then((r) => r.data.data);
  },
  cancel(id: string) {
    return apiClient.delete(`/rcoc/${id}`);
  },
  submit(id: string) {
    return apiClient.post<ApiResponse<RcocRequest>>(`/rcoc/${id}/submit`).then((r) => r.data.data);
  },
  resubmit(id: string) {
    return apiClient
      .post<ApiResponse<RcocRequest>>(`/rcoc/${id}/resubmit`)
      .then((r) => r.data.data);
  },
  baApprove(id: string) {
    return apiClient.post(`/rcoc/${id}/ba/approve`);
  },
  baReturn(id: string, comment: string) {
    return apiClient.post(`/rcoc/${id}/ba/return`, { comment });
  },
  baReject(id: string, comment: string) {
    return apiClient.post(`/rcoc/${id}/ba/reject`, { comment });
  },
  baReassign(id: string, newSectionHeadId: string, comment: string) {
    return apiClient.post(`/rcoc/${id}/ba/reassign`, { newSectionHeadId, comment });
  },
  reportingMatrix() {
    return apiClient.get("/rcoc/ba/reporting-matrix").then((r) => r.data.data);
  },
  apPick(id: string) {
    return apiClient.post(`/rcoc/${id}/ap/pick`);
  },
  apRelease(id: string) {
    return apiClient.post(`/rcoc/${id}/ap/release`);
  },
  apForceRelease(id: string, comment: string) {
    return apiClient.post(`/rcoc/${id}/ap/force-release`, { comment });
  },
  apApprove(id: string, comment?: string) {
    return apiClient.post(`/rcoc/${id}/ap/approve`, { comment });
  },
  apReject(id: string, comment: string) {
    return apiClient.post(`/rcoc/${id}/ap/reject`, { comment });
  },
};