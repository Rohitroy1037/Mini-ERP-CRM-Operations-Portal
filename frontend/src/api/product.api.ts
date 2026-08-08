import apiClient from "./client";
import { ApiResponse, Product, ProductInput, Pagination } from "../types";

export interface ProductListResponse {
  products: Product[];
  pagination: Pagination;
}

export async function getProducts(params: {
  search?: string;
  category?: string;
  lowStock?: boolean;
  status?: string;
  page?: number;
  limit?: number;
} = {}): Promise<ProductListResponse> {
  const queryParams = new URLSearchParams();
  if (params.search) queryParams.append("search", params.search);
  if (params.category && params.category !== "ALL") queryParams.append("category", params.category);
  if (params.lowStock) queryParams.append("lowStock", "true");
  if (params.status && params.status !== "ALL") queryParams.append("status", params.status);
  if (params.page) queryParams.append("page", String(params.page));
  if (params.limit) queryParams.append("limit", String(params.limit));

  const response = await apiClient.get<ApiResponse<ProductListResponse>>(
    `/products?${queryParams.toString()}`
  );
  return response.data.data;
}

export async function getProductById(id: string): Promise<Product> {
  const response = await apiClient.get<ApiResponse<{ product: Product }>>(`/products/${id}`);
  return response.data.data.product;
}

export async function createProduct(data: ProductInput): Promise<Product> {
  const response = await apiClient.post<ApiResponse<{ product: Product }>>("/products", data);
  return response.data.data.product;
}

export async function updateProduct(id: string, data: Partial<ProductInput>): Promise<Product> {
  const response = await apiClient.put<ApiResponse<{ product: Product }>>(`/products/${id}`, data);
  return response.data.data.product;
}

export async function adjustProductStock(id: string, quantityChange: number): Promise<Product> {
  const response = await apiClient.patch<ApiResponse<{ product: Product }>>(
    `/products/${id}/stock`,
    { quantityChange }
  );
  return response.data.data.product;
}

export async function deleteProduct(id: string): Promise<void> {
  await apiClient.delete<ApiResponse>(`/products/${id}`);
}
