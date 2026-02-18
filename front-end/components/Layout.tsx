
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ApiUser } from '../types';
import { hasPermission } from '../services/permission';

const SidebarItem = ({ to, icon, label, isActive }: { to: string, icon: string, label: string, isActive: boolean }) => (
  <Link
    to={to}
    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group ${
      isActive 
        ? 'bg-primary/10 text-primary border-l-4 border-primary' 
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`}
  >
    <span className={`material-symbols-outlined text-[22px] ${isActive ? 'fill-current' : ''}`}>{icon}</span>
    <span className="text-sm font-semibold">{label}</span>
  </Link>
);

interface LayoutProps {
  children: React.ReactNode;
  user: ApiUser | null;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  const location = useLocation();
  const canManageRoles = hasPermission('role.manage');

  return (
    <div className="flex h-screen overflow-hidden bg-background-light dark:bg-background-dark">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white">
            <span className="material-symbols-outlined">inventory_2</span>
          </div>
          <div>
            <h1 className="text-slate-900 dark:text-white font-bold text-lg leading-tight">StockMaster</h1>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          <SidebarItem to="/" icon="dashboard" label="Dashboard" isActive={location.pathname === '/'} />
          <SidebarItem to="/inventory" icon="inventory" label="Inventory" isActive={location.pathname.startsWith('/inventory')} />
          <SidebarItem to="/categories" icon="category" label="Categories" isActive={location.pathname === '/categories'} />
          {canManageRoles && (
            <SidebarItem to="/users" icon="group" label="Users" isActive={location.pathname === '/users'} />
          )}
          <SidebarItem to="/kiosk" icon="barcode_scanner" label="Quick Update" isActive={location.pathname === '/kiosk'} />
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 p-2 mb-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <img 
              alt="User" 
              className="w-10 h-10 rounded-full object-cover" 
              src="https://picsum.photos/seed/user1/100/100" 
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-slate-500 truncate">{user?.roles?.[0]?.name || 'User'}</p>
            </div>
          </div>
          <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-bold rounded-lg transition-colors">
            <span className="material-symbols-outlined text-sm">logout</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div className="relative w-full">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
              <input 
                className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-transparent rounded-lg text-sm focus:ring-2 focus:ring-primary focus:bg-white dark:focus:bg-slate-900 transition-all outline-none text-slate-900 dark:text-white"
                placeholder="Search inventory, orders, or users..." 
                type="text"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full transition-colors relative">
              <span className="material-symbols-outlined">notifications</span>
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
            </button>
            <button className="p-2 text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full transition-colors">
              <span className="material-symbols-outlined">settings</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
};
