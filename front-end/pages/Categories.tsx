import React, { useEffect, useMemo, useState } from 'react';
import {
  createCategoryApi,
  deleteCategoryApi,
  getCategoriesApi,
  updateCategoryApi,
} from '../services/api';
import { ApiCategory } from '../types';
import { hasPermission } from '../services/permission';

const Categories: React.FC = () => {
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const canCreate = hasPermission('category.create');
  const canUpdate = hasPermission('category.update');
  const canDelete = hasPermission('category.delete');

  const loadCategories = async () => {
    try {
      setLoading(true);
      const response = await getCategoriesApi();
      setCategories(response.data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return categories.filter((category) => category.name.toLowerCase().includes(term) || String(category.id).includes(term));
  }, [categories, search]);

  const resetForm = () => {
    setName('');
    setDescription('');
    setEditingId(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
      };

      if (editingId) {
        await updateCategoryApi(editingId, payload);
      } else {
        await createCategoryApi(payload);
      }

      resetForm();
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (category: ApiCategory) => {
    setEditingId(category.id);
    setName(category.name);
    setDescription(category.description || '');
  };

  const handleDelete = async (category: ApiCategory) => {
    const ok = window.confirm(`Delete category "${category.name}"?`);
    if (!ok) return;

    setError('');
    try {
      await deleteCategoryApi(category.id);
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete category.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Category Management</h1>
        <p className="text-slate-500 dark:text-slate-400 text-base">Create, update, and delete categories from Laravel API.</p>
      </div>

      {(canCreate || canUpdate) && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            className="md:col-span-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm dark:text-white"
            placeholder="Category name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            className="md:col-span-2 px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm dark:text-white"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="md:col-span-1 flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-3 py-2 bg-primary text-white rounded-lg text-sm font-bold disabled:opacity-60"
            >
              {editingId ? 'Update' : 'Create'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap gap-3 items-center shadow-sm">
        <div className="flex-1 min-w-[200px] relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">filter_list</span>
          <input
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary/20 dark:text-white"
            placeholder="Filter by name or ID..."
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading && <p className="text-slate-500 text-sm">Loading categories...</p>}
      {!loading && error && <p className="text-red-600 text-sm">{error}</p>}

      {!loading && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Description</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Updated</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((category) => (
                <tr key={category.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-slate-600 dark:text-slate-400">{category.id}</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">{category.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{category.description || '-'}</td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{new Date(category.updated_at).toLocaleString()}</td>
                  <td className="px-6 py-4 text-right">
                    {canUpdate && (
                      <button onClick={() => handleEdit(category)} className="px-2 py-1 text-xs font-bold text-primary">
                        Edit
                      </button>
                    )}
                    {canDelete && (
                      <button onClick={() => handleDelete(category)} className="px-2 py-1 text-xs font-bold text-red-600">
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Categories;
