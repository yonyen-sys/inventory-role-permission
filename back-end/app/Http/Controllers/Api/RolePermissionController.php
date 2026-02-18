<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionController extends Controller
{
    private string $roleGuard = 'web';

    private function userPayload(User $user): array
    {
        $user->load('roles', 'permissions');

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'roles' => $user->roles,
            'permissions' => $user->permissions,
            'all_permissions' => $user->getAllPermissions()->values(),
        ];
    }

    public function users()
    {
        $users = User::query()
            ->with('roles', 'permissions')
            ->latest()
            ->paginate(20);

        $users->setCollection(
            $users->getCollection()->map(fn (User $user) => $this->userPayload($user))
        );

        return response()->json($users);
    }

    public function createUser(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', 'exists:roles,name'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);

        $user->assignRole($validated['role']);

        return response()->json([
            'message' => 'User created successfully.',
            'data' => $this->userPayload($user),
        ], 201);
    }

    public function roles()
    {
        $roles = Role::with('permissions')->get();

        return response()->json($roles);
    }

    public function createRole(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:roles,name'],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ]);

        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $role = Role::create([
            'name' => $validated['name'],
            'guard_name' => $this->roleGuard,
        ]);
        $role->syncPermissions($validated['permissions'] ?? []);

        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        return response()->json([
            'message' => 'Role created successfully.',
            'data' => $role->load('permissions'),
        ], 201);
    }

    public function updateRole(Request $request, Role $role)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:roles,name,' . $role->id],
            'permissions' => ['required', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ]);

        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $role->update([
            'name' => $validated['name'],
            'guard_name' => $this->roleGuard,
        ]);
        $role->syncPermissions($validated['permissions']);

        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        return response()->json([
            'message' => 'Role updated successfully.',
            'data' => $role->load('permissions'),
        ]);
    }

    public function permissions()
    {
        return response()->json(Permission::all());
    }

    public function assignRoleToUser(Request $request)
    {
        $validated = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'role' => ['required', 'exists:roles,name'],
        ]);

        $user = User::findOrFail($validated['user_id']);
        $user->syncRoles([$validated['role']]);

        return response()->json([
            'message' => 'Role assigned successfully.',
            'data' => $this->userPayload($user),
        ]);
    }

    public function syncRolePermissions(Request $request)
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $validated = $request->validate([
            'role' => ['required', 'exists:roles,name'],
            'permissions' => ['required', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ]);

        $role = Role::findByName($validated['role'], $this->roleGuard);
        $role->syncPermissions($validated['permissions']);
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        return response()->json([
            'message' => 'Role permissions updated successfully.',
            'data' => $role->load('permissions'),
        ]);
    }
}
