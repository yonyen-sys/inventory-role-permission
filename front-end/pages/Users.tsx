import React, { useEffect, useMemo, useState } from 'react';
import {
  assignRoleToUserApi,
  createRoleApi,
  createUserApi,
  getPermissionsApi,
  getRolesApi,
  meApi,
  getUsersApi,
  updateRoleApi,
} from '../services/api';
import { ApiPermission, ApiRole, ApiUser } from '../types';
import { hasPermission } from '../services/permission';
import { setStoredUser } from '../services/auth';

const Users: React.FC = () => {
  const canManageRoles = hasPermission('role.manage');
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [roles, setRoles] = useState<ApiRole[]>([]);
  const [permissions, setPermissions] = useState<ApiPermission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('employee');
  const [creatingUser, setCreatingUser] = useState(false);

  const [selectedRole, setSelectedRole] = useState('employee');
  const [selectedRoleName, setSelectedRoleName] = useState('employee');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [savingRolePermissions, setSavingRolePermissions] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRolePermissions, setNewRolePermissions] = useState<string[]>([]);
  const [creatingRole, setCreatingRole] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersRes, rolesRes, permissionsRes] = await Promise.all([
        getUsersApi(),
        getRolesApi(),
        getPermissionsApi(),
      ]);
      setUsers(usersRes.data);
      setRoles(rolesRes);
      setPermissions(permissionsRes);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user management data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (roles.length === 0) return;
    const role = roles.find((r) => r.name === selectedRole) || roles[0];
    if (!role) return;
    setSelectedRole(role.name);
    setSelectedRoleName(role.name);
    setSelectedPermissions((role.permissions || []).map((p) => p.name));
  }, [roles, selectedRole]);

  const stats = useMemo(() => {
    const total = users.length;
    const admins = users.filter((u) => (u.roles || []).some((r) => r.name === 'admin')).length;
    const employees = users.filter((u) => (u.roles || []).some((r) => r.name === 'employee')).length;
    return { total, admins, employees };
  }, [users]);

  const handleCreateUser = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setCreatingUser(true);
    try {
      await createUserApi({
        name: newName.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role: newRole,
      });
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('employee');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create user.');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleAssignRole = async (userId: number, role: string) => {
    setError('');
    try {
      await assignRoleToUserApi(userId, role);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign role.');
    }
  };

  const togglePermission = (permissionName: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permissionName) ? prev.filter((name) => name !== permissionName) : [...prev, permissionName]
    );
  };

  const toggleNewRolePermission = (permissionName: string) => {
    setNewRolePermissions((prev) =>
      prev.includes(permissionName) ? prev.filter((name) => name !== permissionName) : [...prev, permissionName]
    );
  };

  const handleCreateRole = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setCreatingRole(true);
    try {
      await createRoleApi({
        name: newRoleName.trim(),
        permissions: newRolePermissions,
      });
      setNewRoleName('');
      setNewRolePermissions([]);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create role.');
    } finally {
      setCreatingRole(false);
    }
  };

  const handleSaveRolePermissions = async () => {
    setError('');
    setSavingRolePermissions(true);
    try {
      const role = roles.find((item) => item.name === selectedRole);
      if (!role) {
        throw new Error('Role not found.');
      }

      await updateRoleApi(role.id, {
        name: selectedRoleName.trim(),
        permissions: selectedPermissions,
      });
      const me = await meApi();
      setStoredUser(me);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save role permissions.');
    } finally {
      setSavingRolePermissions(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-8">
      {!canManageRoles && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          You do not have permission to manage users and roles.
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-slate-900 dark:text-white text-3xl font-extrabold leading-tight tracking-tight">User & Role Management</h1>
          <p className="text-slate-500 dark:text-slate-400 text-base font-normal">Manage users, assign roles, and control permissions.</p>
        </div>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}
      {loading && <p className="text-slate-500 text-sm">Loading users and roles...</p>}

      {canManageRoles && (
        <form onSubmit={handleCreateUser} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Name"
          className="px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm dark:text-white"
          required
        />
        <input
          type="email"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          placeholder="Email"
          className="px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm dark:text-white"
          required
        />
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Password"
          className="px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm dark:text-white"
          required
        />
        <select
          value={newRole}
          onChange={(e) => setNewRole(e.target.value)}
          className="px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm dark:text-white"
          required
        >
          {roles.map((role) => (
            <option key={role.id} value={role.name}>
              {role.name}
            </option>
          ))}
        </select>
        <button type="submit" disabled={creatingUser} className="px-3 py-2 bg-primary text-white rounded-lg text-sm font-bold disabled:opacity-60">
          {creatingUser ? 'Creating...' : 'Create User'}
        </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">Total Users</p>
          <p className="text-slate-900 dark:text-white text-3xl font-black">{stats.total}</p>
        </div>
        <div className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">Admins</p>
          <p className="text-slate-900 dark:text-white text-3xl font-black">{stats.admins}</p>
        </div>
        <div className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">Employees</p>
          <p className="text-slate-900 dark:text-white text-3xl font-black">{stats.employees}</p>
        </div>
      </div>

      {canManageRoles && (
        <form onSubmit={handleCreateRole} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="md:col-span-2">
            <p className="text-sm font-bold text-slate-900 dark:text-white">Create New Role</p>
            <p className="text-xs text-slate-500">Create a custom role and assign permissions.</p>
          </div>
          <input
            value={newRoleName}
            onChange={(e) => setNewRoleName(e.target.value)}
            placeholder="Role name"
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm dark:text-white"
            required
          />
          <button type="submit" disabled={creatingRole} className="px-3 py-2 bg-primary text-white rounded-lg text-sm font-bold disabled:opacity-60">
            {creatingRole ? 'Creating role...' : 'Create Role'}
          </button>
          <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-2">
            {permissions.map((permission) => (
              <label key={`new-role-${permission.id}`} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">{permission.name}</span>
                <input
                  type="checkbox"
                  checked={newRolePermissions.includes(permission.name)}
                  onChange={() => toggleNewRolePermission(permission.name)}
                  className="h-4 w-4"
                />
              </label>
            ))}
          </div>
        </form>
      )}

      {canManageRoles && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 flex flex-col gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Team Directory</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/30 dark:bg-slate-800/20">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Current Role</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Assign Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {users.map((user) => {
                    const currentRole = user.roles?.[0]?.name || 'none';
                    return (
                      <tr key={user.id} className="hover:bg-primary/5 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-900 dark:text-white leading-none">{user.name}</span>
                            <span className="text-xs text-slate-500 mt-1">{user.email}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-bold bg-primary/10 text-primary ring-1 ring-inset ring-primary/20 uppercase">
                            {currentRole}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <select
                              defaultValue={currentRole}
                              onChange={(e) => handleAssignRole(user.id, e.target.value)}
                              className="px-2 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 dark:text-white"
                            >
                              {roles.map((role) => (
                                <option key={role.id} value={role.name}>
                                  {role.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden sticky top-24">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              <h2 className="text-slate-900 dark:text-white text-xl font-bold">Role Permissions</h2>
              <p className="text-slate-500 text-xs mt-1 font-medium">Role:</p>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="mt-2 w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm dark:text-white"
              >
                {roles.map((role) => (
                  <option key={role.id} value={role.name}>
                    {role.name}
                  </option>
                ))}
              </select>
              <p className="text-slate-500 text-xs mt-3 font-medium">Role Name:</p>
              <input
                value={selectedRoleName}
                onChange={(e) => setSelectedRoleName(e.target.value)}
                className="mt-2 w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm dark:text-white"
              />
            </div>
            <div className="p-6 flex flex-col gap-3">
              {permissions.map((permission) => (
                <label key={permission.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{permission.name}</span>
                  <input
                    type="checkbox"
                    checked={selectedPermissions.includes(permission.name)}
                    onChange={() => togglePermission(permission.name)}
                    className="h-4 w-4"
                  />
                </label>
              ))}
              <button
                onClick={handleSaveRolePermissions}
                disabled={savingRolePermissions}
                className="mt-4 w-full bg-primary py-2.5 rounded-lg text-white font-bold text-sm hover:bg-primary/90 transition-all disabled:opacity-60"
              >
                {savingRolePermissions ? 'Saving...' : 'Save Role Changes'}
              </button>
            </div>
          </div>
        </div>
        </div>
      )}
    </div>
  );
};

export default Users;
