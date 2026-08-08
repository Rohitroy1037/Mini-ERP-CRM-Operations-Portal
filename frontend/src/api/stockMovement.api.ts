import apiClient from "./client";
import { ApiResponse, StockMovement, StockMovementInput, Pagination } from "../types";

export interface StockMovementListResponse {
  movements: StockMovement[];
  pagination: Pagination;
}

export async function getStockMovements(params: {
  productId?: string;
  type?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
} = {}): Promise<StockMovementListResponse> {
  const queryParams = new URLSearchParams();
  if (params.productId) queryParams.append("productId", params.productId);
  if (params.type) queryParams.append("type", params.type);
  if (params.startDate) queryParams.append("startDate", params.startDate);
  if (params.endDate) queryParams.append("endDate", params.endDate);
  if (params.page) queryParams.append("page", String(params.page));
  if (params.limit) queryParams.append("limit", String(params.limit));

  const response = await apiClient.get<ApiResponse<StockMovementListResponse>>(
    `/stock-movements?${queryParams.toString()}`
  );
  return response.data.data;
}

export async function getStockMovementById(id: string): Promise<StockMovement> {
  const response = await apiClient.get<ApiResponse<{ movement: StockMovement }>>(
    `/stock-movements/${id}`
  );
  return response.data.data.movement;
}

export async function recordStockMovement(data: StockMovementInput): Promise<StockMovement> {
  const response = await apiClient.post<ApiResponse<{ movement: StockMovement }>>(
    "/stock-movements",
    data
  );
  return response.data.data.movement;
}

export async function getProductStockHistory(productId: string): Promise<StockMovement[]> {
  const response = await apiClient.get<ApiResponse<{ history: StockMovement[] }>>(
    `/stock-movements/product/${productId}`
  );
  return response.data.data.history;
}
