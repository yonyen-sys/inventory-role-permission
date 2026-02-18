<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'category.view',
            'category.create',
            'category.update',
            'category.delete',
            'product.view',
            'product.create',
            'product.update',
            'product.delete',
            'role.manage',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        $adminRole = Role::firstOrCreate(['name' => 'admin']);
        $employeeRole = Role::firstOrCreate(['name' => 'employee']);

        $adminRole->syncPermissions(Permission::all());
        $employeeRole->syncPermissions([
            'category.view',
            'product.view',
        ]);

        $adminUser = User::firstOrCreate(
            ['email' => 'admin@inventory.test'],
            [
                'name' => 'Inventory Admin',
                'password' => Hash::make('Password123!'),
            ]
        );

        $adminUser->syncRoles([$adminRole]);
    }
}
