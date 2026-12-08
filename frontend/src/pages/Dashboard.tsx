import React, { useEffect, useState } from 'react';
import { apiClient } from '../api/client';
import { useLanguage } from '../i18n/LanguageContext';
import { Link } from 'react-router-dom';
import {
  Users,
  Repeat,
  Droplet,
  AlertTriangle,
  HeartPulse,
  ArrowUpRight,
  Activity
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import { Skeleton } from '../components/common/Skeleton';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { getBloodTypeBadge } from '../utils/persian';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    apiClient
      .get('/reports/dashboard')
      .then((dashRes) => setStats(dashRes.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <Skeleton variant="Card" rows={4} />;
  }

  const kpis = [
    {
      title: t.dashboard.kpiBlood,
      value: stats?.available_blood_units || 0,
      icon: Droplet,
      accent: 'text-rose-600 bg-rose-50 border-rose-200/70',
      subtitle: t.dashboard.kpiBloodSub
    },
    {
      title: t.dashboard.kpiPatients,
      value: stats?.total_patients_waiting || 0,
      icon: Users,
      accent: 'text-blue-600 bg-blue-50 border-blue-200/70',
      subtitle: t.dashboard.kpiPatientsSub
    },
    {
      title: t.dashboard.kpiDonors,
      value: stats?.total_donors || 0,
      icon: HeartPulse,
      accent: 'text-emerald-600 bg-emerald-50 border-emerald-200/70',
      subtitle: t.dashboard.kpiDonorsSub
    },
    {
      title: t.dashboard.kpiCycles,
      value: stats?.active_exchange_cycles || 0,
      icon: Repeat,
      accent: 'text-indigo-600 bg-indigo-50 border-indigo-200/70',
      subtitle: t.dashboard.kpiCyclesSub
    },
  ];

  const bloodStockData = (stats?.blood_stock_by_type || []).map((b: any) => ({
    name: b.blood_type,
    count: b.count,
    volume: b.total_volume,
  }));

  const urgentPatients = stats?.top_urgent_patients || [];

  return (
    <ErrorBoundary fallbackTitle="Failed to load dashboard">
      <div className="space-y-6">
        {/* Hero Clinical Diagnostic Banner */}
        <section className="glass-card p-6 sm:p-8 rounded-[1.75rem] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative overflow-hidden">
          <div className="lg:col-span-5 space-y-4 z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-[11px] font-bold">
              <Activity className="w-3.5 h-3.5" />
              <span>{t.dashboard.telemetry}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {t.dashboard.heroTitle}{' '}
              <span className="text-blue-600">{t.dashboard.heroAccent}</span>
            </h1>

            <p className="text-xs text-slate-500 leading-relaxed">
              {t.dashboard.heroDesc}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/cycles" className="btn-glass-primary px-5 py-2.5 text-xs inline-flex items-center gap-1.5 whitespace-nowrap">
                <span>{t.dashboard.btnCycles}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/inventory" className="btn-glass-secondary px-5 py-2.5 text-xs whitespace-nowrap">
                {t.dashboard.btnStock}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 flex items-center justify-center relative">
            <div className="absolute w-52 h-52 rounded-full border border-blue-200/60 pointer-events-none" />
            <img
              src="/kidney_hero.jpg"
              alt="Renal Diagnostics"
              className="w-56 h-56 object-contain mix-blend-multiply relative z-10"
            />
          </div>

          <div className="lg:col-span-3 space-y-3 z-10">
            <div className="p-3.5 rounded-2xl bg-white/80 border border-white shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t.dashboard.dbEngine}
              </span>
              <div className="flex items-center justify-between mt-1 gap-2">
                <span className="text-sm font-extrabold text-slate-900">PostgreSQL 16</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                  {t.dashboard.healthy}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/80 border border-white shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t.dashboard.allocStrategy}
              </span>
              <div className="flex items-center justify-between mt-1 gap-2">
                <span className="text-sm font-extrabold text-slate-900">FEFO + Skip Locked</span>
                <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />
              </div>
            </div>
          </div>
        </section>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <div key={idx} className="glass-card glass-card-interactive p-5">
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-2xl border ${kpi.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                    {kpi.value}
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="text-xs font-bold text-slate-800">{kpi.title}</h3>
                  <p className="text-[11px] text-slate-400 font-medium mt-0.5">{kpi.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Charts & Urgent Waitlist */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/70">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Droplet className="w-4 h-4 text-blue-600" />
                <span>{t.dashboard.chartTitle}</span>
              </h3>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100 whitespace-nowrap">
                {t.dashboard.fefoReady}
              </span>
            </div>

            <div className="h-[280px] w-full pt-2" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bloodStockData} margin={{ top: 10, right: 10, left: -10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748B" tick={{ fill: '#334155', fontSize: 12, fontWeight: 600 }} />
                  <YAxis stroke="#64748B" tick={{ fill: '#64748B', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255,255,255,0.95)',
                      borderColor: '#E2E8F0',
                      borderRadius: '14px',
                      boxShadow: '0 10px 25px rgba(15,23,42,0.08)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#0066FF" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/70">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>{t.dashboard.urgentTitle}</span>
              </h3>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
                {t.dashboard.immediateAction}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="biotech-table">
                <thead>
                  <tr>
                    <th>{t.dashboard.colPatient}</th>
                    <th>{t.dashboard.colBlood}</th>
                    <th>{t.dashboard.colUrgency}</th>
                    <th>{t.dashboard.colHospital}</th>
                    <th>{t.dashboard.colWaiting}</th>
                  </tr>
                </thead>
                <tbody>
                  {urgentPatients.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center text-xs text-slate-400 py-8">
                        {t.dashboard.noUrgent}
                      </td>
                    </tr>
                  ) : (
                    urgentPatients.map((p: any, i: number) => (
                      <tr key={i}>
                        <td className="font-bold text-slate-900">{p.full_name}</td>
                        <td>
                          <span className={`inline-flex items-center whitespace-nowrap px-2 py-0.5 rounded-md text-xs border ${getBloodTypeBadge(p.blood_type)}`}>
                            {p.blood_type}
                          </span>
                        </td>
                        <td>
                          <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            {t.dashboard.criticalL3}
                          </span>
                        </td>
                        <td className="text-xs text-slate-600">{p.hospital_name}</td>
                        <td className="text-xs text-slate-500 font-mono whitespace-nowrap">{p.waiting_since}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
};
