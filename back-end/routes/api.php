<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\RolePermissionController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/categories', [CategoryController::class, 'index'])->middleware('permission:category.view');
    Route::post('/categories', [CategoryController::class, 'store'])->middleware('permission:category.create');
    Route::get('/categories/{category}', [CategoryController::class, 'show'])->middleware('permission:category.view');
    Route::put('/categories/{category}', [CategoryController::class, 'update'])->middleware('permission:category.update');
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->middleware('permission:category.delete');

    Route::get('/products', [ProductController::class, 'index'])->middleware('permission:product.view');
    Route::post('/products', [ProductController::class, 'store'])->middleware('permission:product.create');
    Route::get('/products/{product}', [ProductController::class, 'show'])->middleware('permission:product.view');
    Route::put('/products/{product}', [ProductController::class, 'update'])->middleware('permission:product.update');
    Route::delete('/products/{product}', [ProductController::class, 'destroy'])->middleware('permission:product.delete');

    Route::middleware('permission:role.manage')->group(function () {
        Route::get('/users', [RolePermissionController::class, 'users']);
        Route::post('/users', [RolePermissionController::class, 'createUser']);
        Route::get('/roles', [RolePermissionController::class, 'roles']);
        Route::post('/roles', [RolePermissionController::class, 'createRole']);
        Route::put('/roles/{role}', [RolePermissionController::class, 'updateRole']);
        Route::get('/permissions', [RolePermissionController::class, 'permissions']);
        Route::post('/users/assign-role', [RolePermissionController::class, 'assignRoleToUser']);
        Route::post('/roles/sync-permissions', [RolePermissionController::class, 'syncRolePermissions']);
    });
});
