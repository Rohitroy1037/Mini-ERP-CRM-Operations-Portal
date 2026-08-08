import apiClient from "./client";
import { ApiResponse, Challan, ChallanInput, Pagination } from "../types";

export interface ChallanListResponse {
  challans: Challan[];
  pagination: Pagination;
}

export async function getChallans(params: {
  status?: string;
  page?: number;
  limit?: number;
} = {}): Promise<ChallanListResponse> {
  const queryParams = new URLSearchParams();
  if (params.status) queryParams.append("status", params.status);
  if (params.page) queryParams.append("page", String(params.page));
  if (params.limit) queryParams.append("limit", String(params.limit));
  const response = await apiClient.get<ApiResponse<ChallanListResponse>>(
    `/challans?${queryParams.toString()}`
  );
  return response.data.data;
}

export async function getChallanById(id: string): Promise<Challan> {
  const response = await apiClient.get<ApiResponse<{ challan: Challan }>>(
    `/challans/${id}`
  );
  return response.data.data.challan;
}

export async function createChallan(data: ChallanInput): Promise<Challan> {
  const response = await apiClient.post<ApiResponse<{ challan: Challan }>>(
    "/challans",
    data
  );
  return response.data.data.challan;
}

export async function updateChallan(id: string, data: Partial<ChallanInput>): Promise<Challan> {
  const response = await apiClient.put<ApiResponse<{ challan: Challan }>>(
    `/challans/${id}`,
    data
  );
  return response.data.data.challan;
}

export async function deleteChallan(id: string): Promise<void> {
  await apiClient.delete<ApiResponse<null>>(`/challans/${id}`);
}

export async function confirmChallan(id: string): Promise<Challan> {
  const response = await apiClient.post<ApiResponse<{ challan: Challan }>>(
    `/challans/${id}/confirm`
  );
  return response.data.data.challan;
}
