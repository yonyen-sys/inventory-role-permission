
import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MOCK_ACTIVITY } from '../constants';
import { getInventoryInsights } from '../services/geminiService';
import { MOCK_PRODUCTS } from '../constants';

const data = [
  { name: 'Week 1', value: 400 },
  { name: 'Week 2', value: 700 },
  { name: 'Week 3', value: 500 },
  { name: 'Week 4', value: 900 },
];

const MetricCard = ({ title, value, icon, trend, color }: any) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-2 bg-${color}-50 dark:bg-${color}-900/20 text-${color}-600 rounded-lg`}>
        <span className="material-symbols-outlined">{icon}</span>
      </div>
      <span className={`text-xs font-bold ${trend > 0 ? 'text-green-500 bg-green-50 dark:bg-green-950/30' : 'text-red-500 bg-red-50 dark:bg-red-950/30'} flex items-center px-2 py-1 rounded-full`}>
        <span className="material-symbols-outlined text-sm">{trend > 0 ? 'trending_up' : 'trending_down'}</span> {Math.abs(trend)}%
      </span>
    </div>
    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{title}</p>
    <p className="text-3xl font-bold mt-1 dark:text-white">{value}</p>
  </div>
);

const Dashboard: React.FC = () => {
  const [insights, setInsights] = useState<{insight: string, priority: string}[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(true);

  useEffect(() => {
    const fetchInsights = async () => {
      setLoadingInsights(true);
      const data = await getInventoryInsights(MOCK_PRODUCTS);
      setInsights(data);
      setLoadingInsights(false);
    };
    fetchInsights();
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Admin Dashboard</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Overview of your inventory and warehouse performance.</p>
        </div>
        <button className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all shadow-lg shadow-primary/20">
          <span className="material-symbols-outlined text-xl">add</span>
          New Product
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard title="Total Products" value="1,284" icon="inventory" trend={2.5} color="blue" />
        <MetricCard title="Low Stock Alerts" value="12" icon="warning" trend={15} color="red" />
        <MetricCard title="Total Inventory Value" value="$45,200" icon="payments" trend={4.2} color="emerald" />
        <MetricCard title="Active Orders" value="86" icon="local_shipping" trend={1.8} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold dark:text-white">Stock Movement Trends</h3>
              <p className="text-sm text-slate-500">Inventory flow over the last 30 days</p>
            </div>
            <div className="flex gap-2">
              {['7 Days', '30 Days', '90 Days'].map((period) => (
                <button key={period} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${period === '30 Days' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
                  {period}
                </button>
              ))}
            </div>
          </div>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#137fec" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#137fec" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#137fec" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary to-[#0e60b3] rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10">
            <h4 className="text-sm font-bold opacity-80 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">smart_toy</span> AI Insights
            </h4>
            <div className="space-y-4">
              {loadingInsights ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-white/20 rounded w-3/4"></div>
                  <div className="h-4 bg-white/20 rounded w-1/2"></div>
                  <div className="h-4 bg-white/20 rounded w-5/6"></div>
                </div>
              ) : (
                insights.map((item, idx) => (
                  <div key={idx} className="bg-white/10 backdrop-blur-md rounded-lg p-3 border border-white/20">
                    <div className="flex justify-between items-center mb-1">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${item.priority === 'High' ? 'bg-red-500' : 'bg-emerald-500'}`}>
                        {item.priority} Priority
                      </span>
                    </div>
                    <p className="text-sm font-medium leading-tight">{item.insight}</p>
                  </div>
                ))
              )}
            </div>
          </div>
          <span className="material-symbols-outlined absolute -right-4 -bottom-4 text-white/10 text-9xl">analytics</span>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold dark:text-white">Recent Activity</h3>
            <p className="text-sm text-slate-500">Real-time updates from your warehouse team</p>
          </div>
          <button className="text-primary text-sm font-bold hover:underline">View All Logs</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Action</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date & Time</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {MOCK_ACTIVITY.map((activity) => (
                <tr key={activity.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="size-8 rounded bg-green-100 dark:bg-green-900/30 text-green-600 flex items-center justify-center">
                        <span className="material-symbols-outlined text-lg">add_box</span>
                      </div>
                      <div>
                        <p className="text-sm font-bold dark:text-slate-200">{activity.action}</p>
                        {activity.sku && <p className="text-xs text-slate-500">SKU: {activity.sku}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="size-7 rounded-full bg-slate-200" />
                      <span className="text-sm font-medium dark:text-slate-300">{activity.user}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-primary/10 text-primary uppercase">{activity.role}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">{activity.dateTime}</td>
                  <td className="px-6 py-4 text-right">
                    <span className={`text-xs font-bold ${activity.status === 'Verified' ? 'text-emerald-600' : 'text-amber-600'}`}>{activity.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
