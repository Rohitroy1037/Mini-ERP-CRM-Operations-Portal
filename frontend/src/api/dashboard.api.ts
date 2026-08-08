import apiClient from "./client";
import { ApiResponse, DashboardMetrics, ActivityItem } from "../types";

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const [customersRes, productsRes, lowStockRes, challansRes] = await Promise.all([
    apiClient.get<ApiResponse>("/customers?limit=1"),
    apiClient.get<ApiResponse>("/products?limit=1"),
    apiClient.get<ApiResponse>("/products?lowStock=true&limit=1"),
    apiClient.get<ApiResponse>("/challans?limit=50"),
  ]);

  const challanData = challansRes.data.data?.challans || [];
  const confirmedChallans = challanData.filter((c: any) => c.status === "CONFIRMED");
  const draftChallans = challanData.filter((c: any) => c.status === "DRAFT");
  const totalDispatchedValue = confirmedChallans.reduce(
    (sum: number, c: any) => sum + (c.totalAmount || 0),
    0
  );

  return {
    totalCustomers: customersRes.data.data?.pagination?.total || 0,
    totalProducts: productsRes.data.data?.pagination?.total || 0,
    lowStockCount: lowStockRes.data.data?.pagination?.total || 0,
    totalChallans: challansRes.data.data?.pagination?.total || 0,
    confirmedChallans: confirmedChallans.length,
    draftChallans: draftChallans.length,
    totalDispatchedValue,
  };
}

export async function getRecentActivity(): Promise<ActivityItem[]> {
  const [movementsRes, challansRes] = await Promise.all([
    apiClient.get<ApiResponse>("/stock-movements?limit=5"),
    apiClient.get<ApiResponse>("/challans?limit=5"),
  ]);

  const activities: ActivityItem[] = [];

  // Map challans
  (challansRes.data.data?.challans || []).forEach((c: any) => {
    activities.push({
      id: `challan-${c.id}`,
      title: `Sales Challan ${c.challanNumber}`,
      subtitle: `Customer: ${c.customer?.name || "N/A"} • Amount: ₹${Number(c.totalAmount || 0).toLocaleString()}`,
      timestamp: c.createdAt,
      type: "challan",
      status: c.status,
      badgeColor: c.status === "CONFIRMED" ? "success" : "warning",
    });
  });

  // Map stock movements
  (movementsRes.data.data?.movements || []).forEach((m: any) => {
    activities.push({
      id: `stock-${m.id}`,
      title: `Stock ${m.type}: ${m.product?.name || "Product"}`,
      subtitle: `Quantity: ${m.quantity} ${m.product?.unit || "units"} (Stock: ${m.previousStock} → ${m.newStock})`,
      timestamp: m.createdAt,
      type: "stock",
      status: m.type,
      badgeColor: m.type === "IN" ? "success" : m.type === "OUT" ? "danger" : "info",
    });
  });

  // Sort by latest timestamp
  return activities.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  ).slice(0, 8);
}
