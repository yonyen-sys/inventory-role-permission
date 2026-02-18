import { ApiUser } from '../types';

const TOKEN_KEY = 'inventory_token';
const USER_KEY = 'inventory_user';

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);

export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

export const getStoredUser = (): ApiUser | null => {
  const user = localStorage.getItem(USER_KEY);

  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user) as ApiUser;
  } catch {
    return null;
  }
};

export const setStoredUser = (user: ApiUser): void => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearStoredUser = (): void => {
  localStorage.removeItem(USER_KEY);
};

export const clearSession = (): void => {
  clearToken();
  clearStoredUser();
};
