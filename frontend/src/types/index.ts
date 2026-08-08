export type UserRole = "ADMIN" | "SALES" | "WAREHOUSE" | "ACCOUNTS";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiResponse<T = any> {
  status: "SUCCESS" | "ERROR";
  message: string;
  data: T;
}

export type CustomerStatus = "ACTIVE" | "INACTIVE" | "LEAD";

export interface Customer {
  id: string;
  name: string;
  email?: string | null;
  phone: string;
  company?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  gstin?: string | null;
  status: CustomerStatus;
  createdById?: string | null;
  createdBy?: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerInput {
  name: string;
  email?: string;
  phone: string;
  company?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  gstin?: string;
  status?: CustomerStatus;
}

export type ProductStatus = "ACTIVE" | "INACTIVE" | "DISCONTINUED";

export interface Product {
  id: string;
  name: string;
  sku: string;
  description?: string | null;
  category?: string | null;
  unit: string;
  price: number;
  costPrice?: number | null;
  stock: number;
  minStockThreshold: number;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  name: string;
  sku: string;
  description?: string;
  category?: string;
  unit?: string;
  price: number;
  costPrice?: number;
  stock?: number;
  minStockThreshold?: number;
  status?: ProductStatus;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardMetrics {
  totalCustomers: number;
  totalProducts: number;
  lowStockCount: number;
  totalChallans: number;
  confirmedChallans: number;
  draftChallans: number;
  totalDispatchedValue: number;
}

export interface ActivityItem {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  type: "challan" | "stock" | "customer" | "product";
  status?: string;
  badgeColor?: string;
}

export type StockMovementType = "IN" | "OUT";

export interface StockMovement {
  id: string;
  productId: string;
  product?: {
    id: string;
    name: string;
    sku: string;
  } | null;
  type: StockMovementType;
  quantity: number;
  reason?: string | null;
  reference?: string | null;
  createdAt: string;
  createdById?: string | null;
}

export interface StockMovementInput {
  productId: string;
  type: StockMovementType;
  quantity: number;
  reason?: string;
  reference?: string;
}

export type ChallanStatus = "DRAFT" | "CONFIRMED";

export interface ChallanItem {
  productId: string;
  quantity: number;
  unitPrice?: number;
}

export interface Challan {
  id: string;
  challanNumber: string;
  customerId: string;
  customer?: {
    id: string;
    name: string;
  } | null;
  items: ChallanItem[];
  status: ChallanStatus;
  totalAmount: number;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  createdById?: string | null;
}

export interface ChallanInput {
  customerId: string;
  items: ChallanItem[];
  notes?: string;
}
