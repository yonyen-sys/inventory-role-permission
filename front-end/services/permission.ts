import { getStoredUser } from './auth';

export const hasPermission = (permission: string): boolean => {
  const user = getStoredUser();

  if (!user) {
    return false;
  }

  const userPermissions = (user.all_permissions || user.permissions || []).map((item) => item.name);
  if (userPermissions.includes(permission)) {
    return true;
  }

  // Admin can be treated as full access in UI.
  return (user.roles || []).some((role) => role.name === 'admin');
};
