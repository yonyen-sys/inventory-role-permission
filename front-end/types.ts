
export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stockLevel: number;
  maxStock: number;
  status: StockStatus;
  image: string;
  description: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Employee';
  status: 'Active' | 'Inactive';
  lastLogin: string;
  avatar?: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  user: string;
  role: string;
  dateTime: string;
  status: string;
  sku?: string;
  details?: string;
}

export interface Category {
  id: string;
  name: string;
  count: number;
  updatedAt: string;
  icon: string;
  children?: Category[];
}

export interface ApiRole {
  id: number;
  name: string;
  permissions?: ApiPermission[];
}

export interface ApiPermission {
  id: number;
  name: string;
}

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  roles?: ApiRole[];
  permissions?: ApiPermission[];
  all_permissions?: ApiPermission[];
}

export interface ApiCategory {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiProduct {
  id: number;
  category_id: number;
  name: string;
  sku: string;
  description: string | null;
  price: string;
  stock: number;
  created_at: string;
  updated_at: string;
  category?: ApiCategory;
}

export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number | null;
  last_page: number;
  last_page_url: string;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
}
