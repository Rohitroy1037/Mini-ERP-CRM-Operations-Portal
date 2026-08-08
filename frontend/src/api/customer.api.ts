import apiClient from "./client";
import { ApiResponse, Customer, CustomerInput, Pagination } from "../types";

export interface CustomerListResponse {
  customers: Customer[];
  pagination: Pagination;
}

export async function getCustomers(params: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
} = {}): Promise<CustomerListResponse> {
  const queryParams = new URLSearchParams();
  if (params.search) queryParams.append("search", params.search);
  if (params.status && params.status !== "ALL") queryParams.append("status", params.status);
  if (params.page) queryParams.append("page", String(params.page));
  if (params.limit) queryParams.append("limit", String(params.limit));

  const response = await apiClient.get<ApiResponse<CustomerListResponse>>(
    `/customers?${queryParams.toString()}`
  );
  return response.data.data;
}

export async function getCustomerById(id: string): Promise<Customer> {
  const response = await apiClient.get<ApiResponse<{ customer: Customer }>>(`/customers/${id}`);
  return response.data.data.customer;
}

export async function createCustomer(data: CustomerInput): Promise<Customer> {
  const response = await apiClient.post<ApiResponse<{ customer: Customer }>>("/customers", data);
  return response.data.data.customer;
}

export async function updateCustomer(id: string, data: Partial<CustomerInput>): Promise<Customer> {
  const response = await apiClient.put<ApiResponse<{ customer: Customer }>>(`/customers/${id}`, data);
  return response.data.data.customer;
}

export async function deleteCustomer(id: string): Promise<void> {
  await apiClient.delete<ApiResponse>(`/customers/${id}`);
}
