import apiClient from "./client";
import { ApiResponse, AuthResponse, User } from "../types";

export async function loginApi(credentials: { email: string; password: string }) {
  const response = await apiClient.post<ApiResponse<AuthResponse>>("/auth/login", credentials);
  return response.data.data;
}

export async function registerApi(userData: {
  name: string;
  email: string;
  password: string;
  role?: string;
}) {
  const response = await apiClient.post<ApiResponse<AuthResponse>>("/auth/register", userData);
  return response.data.data;
}

export async function getMeApi() {
  const response = await apiClient.get<ApiResponse<{ user: User }>>("/auth/me");
  return response.data.data.user;
}
