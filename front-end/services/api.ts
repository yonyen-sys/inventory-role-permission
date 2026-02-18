import { ApiCategory, ApiPermission, ApiProduct, ApiRole, ApiUser, PaginatedResponse } from '../types';
import { getToken } from './auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface ApiErrorPayload {
  message?: string;
}

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  requiresAuth?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, requiresAuth = true } = options;
  const token = getToken();

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (requiresAuth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    const errorPayload = payload as ApiErrorPayload | null;
    throw new Error(errorPayload?.message || `Request failed (${response.status})`);
  }

  return payload as T;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: ApiUser;
}

export const loginApi = async (email: string, password: string): Promise<LoginResponse> =>
  request<LoginResponse>('/login', {
    method: 'POST',
    body: { email, password },
    requiresAuth: false,
  });

export const logoutApi = async (): Promise<{ message: string }> =>
  request<{ message: string }>('/logout', { method: 'POST' });

export const meApi = async (): Promise<ApiUser> => request<ApiUser>('/me');

export const getCategoriesApi = async (): Promise<PaginatedResponse<ApiCategory>> =>
  request<PaginatedResponse<ApiCategory>>('/categories');

export const getProductsApi = async (): Promise<PaginatedResponse<ApiProduct>> =>
  request<PaginatedResponse<ApiProduct>>('/products');

interface ApiMutationResponse<T> {
  message: string;
  data: T;
}

export interface CategoryPayload {
  name: string;
  description?: string;
}

export const createCategoryApi = async (payload: CategoryPayload): Promise<ApiMutationResponse<ApiCategory>> =>
  request<ApiMutationResponse<ApiCategory>>('/categories', {
    method: 'POST',
    body: payload,
  });

export const updateCategoryApi = async (
  categoryId: number,
  payload: CategoryPayload
): Promise<ApiMutationResponse<ApiCategory>> =>
  request<ApiMutationResponse<ApiCategory>>(`/categories/${categoryId}`, {
    method: 'PUT',
    body: payload,
  });

export const deleteCategoryApi = async (categoryId: number): Promise<{ message: string }> =>
  request<{ message: string }>(`/categories/${categoryId}`, {
    method: 'DELETE',
  });

export interface ProductPayload {
  category_id: number;
  name: string;
  sku: string;
  description?: string;
  price: number;
  stock: number;
}

export const createProductApi = async (payload: ProductPayload): Promise<ApiMutationResponse<ApiProduct>> =>
  request<ApiMutationResponse<ApiProduct>>('/products', {
    method: 'POST',
    body: payload,
  });

export const updateProductApi = async (
  productId: number,
  payload: ProductPayload
): Promise<ApiMutationResponse<ApiProduct>> =>
  request<ApiMutationResponse<ApiProduct>>(`/products/${productId}`, {
    method: 'PUT',
    body: payload,
  });

export const deleteProductApi = async (productId: number): Promise<{ message: string }> =>
  request<{ message: string }>(`/products/${productId}`, {
    method: 'DELETE',
  });

export const getUsersApi = async (): Promise<PaginatedResponse<ApiUser>> =>
  request<PaginatedResponse<ApiUser>>('/users');

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: string;
}

export const createUserApi = async (payload: CreateUserPayload): Promise<ApiMutationResponse<ApiUser>> =>
  request<ApiMutationResponse<ApiUser>>('/users', {
    method: 'POST',
    body: payload,
  });

export const assignRoleToUserApi = async (userId: number, role: string): Promise<ApiMutationResponse<ApiUser>> =>
  request<ApiMutationResponse<ApiUser>>('/users/assign-role', {
    method: 'POST',
    body: {
      user_id: userId,
      role,
    },
  });

export const getRolesApi = async (): Promise<ApiRole[]> => request<ApiRole[]>('/roles');

export const getPermissionsApi = async (): Promise<ApiPermission[]> => request<ApiPermission[]>('/permissions');

export interface CreateRolePayload {
  name: string;
  permissions?: string[];
}

export const createRoleApi = async (payload: CreateRolePayload): Promise<ApiMutationResponse<ApiRole>> =>
  request<ApiMutationResponse<ApiRole>>('/roles', {
    method: 'POST',
    body: payload,
  });

export interface UpdateRolePayload {
  name: string;
  permissions: string[];
}

export const updateRoleApi = async (
  roleId: number,
  payload: UpdateRolePayload
): Promise<ApiMutationResponse<ApiRole>> =>
  request<ApiMutationResponse<ApiRole>>(`/roles/${roleId}`, {
    method: 'PUT',
    body: payload,
  });

export const syncRolePermissionsApi = async (
  role: string,
  permissions: string[]
): Promise<ApiMutationResponse<ApiRole>> =>
  request<ApiMutationResponse<ApiRole>>('/roles/sync-permissions', {
    method: 'POST',
    body: {
      role,
      permissions,
    },
  });
