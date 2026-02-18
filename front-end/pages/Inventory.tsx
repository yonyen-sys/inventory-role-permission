import React, { useEffect, useMemo, useState } from 'react';
import {
  createProductApi,
  deleteProductApi,
  getCategoriesApi,
  getProductsApi,
  ProductPayload,
  updateProductApi,
} from '../services/api';
import { ApiCategory, ApiProduct } from '../types';
import { hasPermission } from '../services/permission';

const getStockStatus = (stock: number): 'In Stock' | 'Low Stock' | 'Out of Stock' => {
  if (stock <= 0) return 'Out of Stock';
  if (stock <= 10) return 'Low Stock';
  return 'In Stock';
};

const Inventory: React.FC = () => {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Stock Status');
  const [categoryFilter, setCategoryFilter] = useState<string>('All Categories');
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formCategoryId, setFormCategoryId] = useState<string>('');
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState<string>('0');
  const [formStock, setFormStock] = useState<string>('0');
  const canCreate = hasPermission('product.create');
  const canUpdate = hasPermission('product.update');
  const canDelete = hasPermission('product.delete');

  const loadData = async () => {
    try {
      setLoading(true);
      const [productsResponse, categoriesResponse] = await Promise.all([getProductsApi(), getCategoriesApi()]);
      setProducts(productsResponse.data);
      setCategories(categoriesResponse.data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const categoryNames = useMemo(() => categories.map((category) => category.name), [categories]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const status = getStockStatus(product.stock);
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'Stock Status' || status === statusFilter;
      const categoryName = product.category?.name || 'Uncategorized';
      const matchesCategory = categoryFilter === 'All Categories' || categoryName === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [products, searchTerm, statusFilter, categoryFilter]);

  const resetForm = () => {
    setEditingId(null);
    setFormCategoryId('');
    setFormName('');
    setFormSku('');
    setFormDescription('');
    setFormPrice('0');
    setFormStock('0');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    const payload: ProductPayload = {
      category_id: Number(formCategoryId),
      name: formName.trim(),
      sku: formSku.trim(),
      description: formDescription.trim(),
      price: Number(formPrice),
      stock: Number(formStock),
    };

    if (!payload.category_id || Number.isNaN(payload.category_id)) {
      setError('Please select a category.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await updateProductApi(editingId, payload);
      } else {
        await createProductApi(payload);
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product: ApiProduct) => {
    setEditingId(product.id);
    setFormCategoryId(String(product.category_id));
    setFormName(product.name);
    setFormSku(product.sku);
    setFormDescription(product.description || '');
    setFormPrice(String(product.price));
    setFormStock(String(product.stock));
  };

  const handleDelete = async (product: ApiProduct) => {
    const ok = window.confirm(`Delete product "${product.name}"?`);
    if (!ok) return;

    setError('');
    try {
      await deleteProductApi(product.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete product.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">Inventory Management</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Create, update, and delete products from Laravel API.</p>
        </div>
      </div>

      {(canCreate || canUpdate) && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-6 gap-3 mb-6">
          <select
            value={formCategoryId}
            onChange={(e) => setFormCategoryId(e.target.value)}
            className="md:col-span-2 px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm dark:text-white"
            required
          >
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <input
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            className="md:col-span-2 px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm dark:text-white"
            placeholder="Product name"
            required
          />
          <input
            value={formSku}
            onChange={(e) => setFormSku(e.target.value)}
            className="md:col-span-2 px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm dark:text-white"
            placeholder="SKU"
            required
          />
          <input
            value={formDescription}
            onChange={(e) => setFormDescription(e.target.value)}
            className="md:col-span-3 px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm dark:text-white"
            placeholder="Description"
          />
          <input
            type="number"
            min="0"
            step="0.01"
            value={formPrice}
            onChange={(e) => setFormPrice(e.target.value)}
            className="md:col-span-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm dark:text-white"
            placeholder="Price"
            required
          />
          <input
            type="number"
            min="0"
            step="1"
            value={formStock}
            onChange={(e) => setFormStock(e.target.value)}
            className="md:col-span-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm dark:text-white"
            placeholder="Stock"
            required
          />
          <div className="md:col-span-1 flex gap-2">
            <button type="submit" disabled={submitting} className="flex-1 px-3 py-2 bg-primary text-white rounded-lg text-sm font-bold disabled:opacity-60">
              {editingId ? 'Update' : 'Create'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-300">
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center gap-4 mb-6">
        <div className="flex-1 min-w-[300px] relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
          <input
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-primary text-sm placeholder:text-slate-400 dark:text-white"
            placeholder="Search by product name or SKU..."
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg focus:ring-primary text-slate-600 dark:text-slate-400 font-medium"
          >
            <option>All Categories</option>
            {categoryNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <select
            className="text-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg focus:ring-primary text-slate-600 dark:text-slate-400 font-medium"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>Stock Status</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {loading && <p className="text-slate-500 text-sm">Loading products...</p>}
      {!loading && error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      {!loading && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-200 dark:border-slate-800">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Product</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">SKU</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Stock</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredProducts.map((product) => {
                  const status = getStockStatus(product.stock);
                  return (
                    <tr key={product.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{product.name}</p>
                        <p className="text-xs text-slate-500">{product.description || '-'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono font-bold px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded">
                          {product.sku}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{product.category?.name || 'Uncategorized'}</td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">${Number(product.price).toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">{product.stock}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            status === 'In Stock'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : status === 'Low Stock'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                              : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {canUpdate && (
                          <button onClick={() => handleEdit(product)} className="px-2 py-1 text-xs font-bold text-primary">
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button onClick={() => handleDelete(product)} className="px-2 py-1 text-xs font-bold text-red-600">
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-200 dark:border-slate-800">
            <p className="text-sm text-slate-500 font-medium">
              Showing <span className="text-slate-900 dark:text-white font-bold">{filteredProducts.length}</span> products
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
