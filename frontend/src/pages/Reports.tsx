import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { useLanguage } from '../i18n/LanguageContext';
import { BarChart3, Users, Droplet, History, Activity } from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { Skeleton } from '../components/common/Skeleton';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

export const Reports: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'inventory' | 'waitlist' | 'transfusions' | 'audit'>('inventory');
  const [loading, setLoading] = useState<boolean>(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  useEffect(() => {
    setLoading(true);
    apiClient
      .get('/reports/dashboard')
      .then((res) => setDashboardData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));

    apiClient
      .get('/admin/audit-logs?limit=50')
      .then((res) => setAuditLogs(res.data))
      .catch(() => {});
  }, []);

  const bloodData = (dashboardData?.blood_stock_by_type || []).map((item: any) => ({
    name: item.blood_type,
    count: item.count,
    volume: Math.round(item.total_volume / 1000),
  }));

  const waitlistLineData = [
    { name: 'O+', urgent3: 8, urgent2: 12, urgent1: 6 },
    { name: 'A+', urgent3: 6, urgent2: 10, urgent1: 4 },
    { name: 'B+', urgent3: 4, urgent2: 7, urgent1: 3 },
    { name: 'AB+', urgent3: 2, urgent2: 4, urgent1: 2 },
    { name: 'O-', urgent3: 3, urgent2: 5, urgent1: 2 },
    { name: 'A-', urgent3: 2, urgent2: 3, urgent1: 1 },
    { name: 'B-', urgent3: 1, urgent2: 2, urgent1: 1 },
    { name: 'AB-', urgent3: 1, urgent2: 1, urgent1: 1 },
  ];

  const monthlyTransfusionData = [
    { month: 'Jan', volume: 18500, count: 42 },
    { month: 'Feb', volume: 22400, count: 51 },
    { month: 'Mar', volume: 20100, count: 46 },
    { month: 'Apr', volume: 26800, count: 62 },
    { month: 'May', volume: 24500, count: 57 },
    { month: 'Jun', volume: 29200, count: 68 },
    { month: 'Jul', volume: 27900, count: 64 },
    { month: 'Aug', volume: 31200, count: 73 },
  ];

  return (
    <ErrorBoundary fallbackTitle="Failed to load Reports">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span className="p-2 rounded-2xl bg-blue-600 text-white shadow-glass-primary">
              <BarChart3 className="w-5 h-5" />
            </span>
            <span>{t.reports.title}</span>
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            {t.reports.subtitle}
          </p>
        </div>

        <div className="glass-card p-3 flex flex-wrap items-center justify-between gap-4">
          <div className="glass-segmented inline-flex flex-wrap items-center gap-1">
            {[
              { id: 'inventory', label: t.reports.tabInventory, icon: Droplet },
              { id: 'waitlist', label: t.reports.tabWaitlist, icon: Users },
              { id: 'transfusions', label: t.reports.tabTransfusions, icon: Activity },
              { id: 'audit', label: t.reports.tabAudit, icon: History },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                    isActive ? 'glass-segmented-active' : 'text-slate-600 hover:text-slate-900 rounded-full'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <Skeleton variant="Card" rows={3} />
        ) : (
          <div className="glass-card p-6">
            {activeTab === 'inventory' && (
              <div className="h-[340px]" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bloodData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748B" />
                    <YAxis stroke="#64748B" />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0066FF" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {activeTab === 'waitlist' && (
              <div className="h-[340px]" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={waitlistLineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748B" />
                    <YAxis stroke="#64748B" />
                    <Tooltip />
                    <Line type="monotone" dataKey="urgent3" stroke="#E11D48" strokeWidth={2.5} name="Critical (L3)" />
                    <Line type="monotone" dataKey="urgent2" stroke="#0066FF" strokeWidth={2.5} name="Urgent (L2)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {activeTab === 'transfusions' && (
              <div className="h-[340px]" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyTransfusionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="month" stroke="#64748B" />
                    <YAxis stroke="#64748B" />
                    <Tooltip />
                    <Area type="monotone" dataKey="volume" stroke="#0066FF" fill="#DBEAFE" strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            {activeTab === 'audit' && (
              <div className="overflow-x-auto">
                <table className="biotech-table">
                  <thead>
                    <tr>
                      <th>{t.reports.colLogId}</th>
                      <th>{t.reports.colTable}</th>
                      <th>{t.reports.colOp}</th>
                      <th>{t.reports.colActor}</th>
                      <th>{t.reports.colTime}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center text-xs text-slate-400 py-8">
                          {t.reports.noLogs}
                        </td>
                      </tr>
                    ) : (
                      auditLogs.map((log) => (
                        <tr key={log.audit_id}>
                          <td className="font-mono text-xs font-bold">#{log.audit_id}</td>
                          <td className="font-mono text-xs text-blue-600">{log.table_name}</td>
                          <td>
                            <span className="inline-flex items-center whitespace-nowrap px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                              {log.operation}
                            </span>
                          </td>
                          <td className="font-mono text-xs">{log.actor_id || 'system'}</td>
                          <td className="font-mono text-xs text-slate-500 whitespace-nowrap">
                            {log.changed_at ? new Date(log.changed_at).toLocaleString('en-US') : '-'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
};
