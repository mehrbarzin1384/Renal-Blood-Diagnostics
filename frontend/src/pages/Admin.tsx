import React, { useState } from 'react';
import { apiClient } from '../api/client';
import { useLanguage } from '../i18n/LanguageContext';
import { ShieldAlert, RefreshCw, Database, Lock, Sparkles, AlertTriangle } from 'lucide-react';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

export const Admin: React.FC = () => {
  const { t } = useLanguage();
  const [lastMvRefresh, setLastMvRefresh] = useState<string>('-');
  const [runningMv, setRunningMv] = useState<boolean>(false);
  const [runningExpire, setRunningExpire] = useState<boolean>(false);
  const [expiredCount, setExpiredCount] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const users = [
    { id: 1, username: 'admin', role: 'admin', hospital: 'National Coordination Center', created_at: '2026-09-01' },
    { id: 2, username: 'coordinator_kerman', role: 'coordinator', hospital: 'Afzalipour Hospital (Kerman)', created_at: '2026-09-10' },
    { id: 3, username: 'coordinator_tehran', role: 'coordinator', hospital: 'Sina Hospital (Tehran)', created_at: '2026-09-12' },
    { id: 4, username: 'doctor_kerman', role: 'doctor', hospital: 'Payambar Azam Hospital (Kerman)', created_at: '2026-09-15' },
    { id: 5, username: 'nurse_kerman', role: 'nurse', hospital: 'Afzalipour Hospital (Kerman)', created_at: '2026-09-18' },
    { id: 6, username: 'viewer_general', role: 'viewer', hospital: 'Clinical Auditor', created_at: '2026-09-20' },
  ];

  const handleRefreshMV = async () => {
    setRunningMv(true);
    try {
      await apiClient.post('/admin/refresh-materialized-views');
      setLastMvRefresh(new Date().toLocaleTimeString('en-US'));
      setToastMessage('mv_blood_inventory refreshed.');
      setTimeout(() => setToastMessage(null), 3500);
    } catch {
      alert('Failed to refresh materialized view.');
    } finally {
      setRunningMv(false);
    }
  };

  const handleExpireOldBlood = async () => {
    setRunningExpire(true);
    try {
      const res = await apiClient.post('/admin/expire-old-blood');
      const count = res.data.expired_units_count || 0;
      setExpiredCount(count);
      setToastMessage(`${count} expired blood units marked as expired.`);
      setTimeout(() => setToastMessage(null), 4000);
    } catch {
      alert('Failed to run blood expiry sweep.');
    } finally {
      setRunningExpire(false);
    }
  };

  return (
    <ErrorBoundary fallbackTitle="Failed to load System Admin">
      <div className="space-y-6">
        {toastMessage && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-emerald-600 text-white font-semibold text-xs shadow-xl flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>{toastMessage}</span>
          </div>
        )}

        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span className="p-2 rounded-2xl bg-blue-600 text-white shadow-glass-primary">
              <ShieldAlert className="w-5 h-5" />
            </span>
            <span>{t.admin.title}</span>
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            {t.admin.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="glass-card p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200/70 flex items-center justify-center mb-4">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900 mb-1">{t.admin.mvTitle}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{t.admin.mvDesc}</p>
            </div>
            <div>
              <div className="text-[11px] text-slate-400 mb-2.5">
                {t.admin.lastRun} <span className="font-bold text-slate-700 font-mono">{lastMvRefresh}</span>
              </div>
              <button
                onClick={handleRefreshMV}
                disabled={runningMv}
                className="w-full btn-glass-primary py-2.5 text-xs flex items-center justify-center gap-2"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${runningMv ? 'animate-spin' : ''}`} />
                <span>{runningMv ? t.admin.refreshing : t.admin.runRefresh}</span>
              </button>
            </div>
          </div>

          <div className="glass-card p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200/70 flex items-center justify-center mb-4">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900 mb-1">{t.admin.expTitle}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{t.admin.expDesc}</p>
            </div>
            <div>
              <div className="text-[11px] text-slate-400 mb-2.5">
                {t.admin.markedExp} <span className="font-bold text-slate-700">{expiredCount}</span>
              </div>
              <button
                onClick={handleExpireOldBlood}
                disabled={runningExpire}
                className="w-full btn-glass-secondary py-2.5 text-xs flex items-center justify-center gap-2"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${runningExpire ? 'animate-spin' : ''}`} />
                <span>{runningExpire ? t.admin.sweeping : t.admin.runSweep}</span>
              </button>
            </div>
          </div>

          <div className="glass-card p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/70 flex items-center justify-center mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900 mb-1">{t.admin.rlsTitle}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{t.admin.rlsDesc}</p>
            </div>
            <div className="px-3.5 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold text-center whitespace-nowrap">
              {t.admin.rlsActive}
            </div>
          </div>
        </div>

        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">{t.admin.usersTitle}</h3>
            <span className="text-xs font-semibold text-slate-400">{t.admin.seededNote}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="biotech-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Facility</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="font-mono text-xs text-slate-500">#{u.id}</td>
                    <td className="font-bold text-slate-900 font-mono text-xs">{u.username}</td>
                    <td>
                      <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 capitalize">
                        {u.role}
                      </span>
                    </td>
                    <td className="text-xs text-slate-600">{u.hospital}</td>
                    <td className="font-mono text-xs text-slate-400 whitespace-nowrap">{u.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
};
