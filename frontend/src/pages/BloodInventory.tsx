import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { useLanguage } from '../i18n/LanguageContext';
import { Droplet, RefreshCw, AlertTriangle, Building2, Sparkles } from 'lucide-react';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { getBloodTypeBadge } from '../utils/persian';

export const BloodInventory: React.FC = () => {
  const { t } = useLanguage();
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [selectedHospital, setSelectedHospital] = useState<string>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchInventory = () => {
    setLoading(true);
    apiClient
      .get('/inventory')
      .then((res) => setInventory(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleRefreshMV = async () => {
    setRefreshing(true);
    try {
      await apiClient.post('/admin/refresh-materialized-views');
      setToastMessage('mv_blood_inventory refreshed.');
      setTimeout(() => setToastMessage(null), 3500);
      fetchInventory();
    } catch {
      alert('Failed to refresh materialized view.');
    } finally {
      setRefreshing(false);
    }
  };

  const getDaysUntilExpiry = (dateStr: string) => {
    if (!dateStr) return 999;
    const diffTime = new Date(dateStr).getTime() - new Date().getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const hospitalsMap: { [key: string]: any[] } = {};
  inventory.forEach((item) => {
    const hosp = item.hospital_name || 'National Blood Center';
    if (!hospitalsMap[hosp]) hospitalsMap[hosp] = [];
    hospitalsMap[hosp].push(item);
  });

  const hospitalNames = Object.keys(hospitalsMap);
  const filteredHospitals = selectedHospital === 'all'
    ? hospitalNames
    : hospitalNames.filter((h) => h === selectedHospital);

  return (
    <ErrorBoundary fallbackTitle="Failed to load Blood Inventory">
      <div className="space-y-6">
        {toastMessage && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-emerald-600 text-white font-semibold text-xs shadow-xl flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span className="p-2 rounded-2xl bg-blue-600 text-white shadow-glass-primary">
                <Droplet className="w-5 h-5" />
              </span>
              <span>{t.inventory.title}</span>
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {t.inventory.subtitle}
            </p>
          </div>

          <button
            onClick={handleRefreshMV}
            disabled={refreshing}
            className="btn-glass-primary px-5 py-2.5 text-xs flex items-center gap-2 whitespace-nowrap"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? t.inventory.refreshing : t.inventory.refreshBtn}</span>
          </button>
        </div>

        <div className="glass-card p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold text-slate-700">{t.inventory.hospitalLabel}</span>
            <select
              value={selectedHospital}
              onChange={(e) => setSelectedHospital(e.target.value)}
              className="glass-input px-4 py-1.5 text-xs font-semibold"
            >
              <option value="all">{t.inventory.allHospitals}</option>
              {hospitalNames.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>{t.inventory.healthy}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>{t.inventory.low}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>{t.inventory.critical}</span>
            </span>
          </div>
        </div>

        {loading ? (
          <Skeleton variant="Card" rows={3} />
        ) : filteredHospitals.length === 0 ? (
          <EmptyState
            icon={Droplet}
            title={t.inventory.emptyTitle}
            description={t.inventory.emptyDesc}
          />
        ) : (
          <div className="space-y-8">
            {filteredHospitals.map((hospitalName) => {
              const units = hospitalsMap[hospitalName] || [];
              return (
                <div key={hospitalName} className="space-y-4">
                  <div className="flex items-center gap-2.5 ps-3 border-s-4 border-blue-600">
                    <h2 className="text-base font-extrabold text-slate-900">{hospitalName}</h2>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/80 border border-slate-200 text-slate-600 whitespace-nowrap">
                      {units.length} {t.inventory.bloodGroups}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {units.map((u, i) => {
                      const count = u.units_available ?? u.available_units ?? u.unit_count ?? 0;
                      const daysLeft = getDaysUntilExpiry(u.earliest_expiry || u.nearest_expiry);
                      const isExpiringSoon = daysLeft <= 7 && daysLeft >= 0;

                      const maxTarget = 20;
                      const percentage = Math.min(100, Math.round((count / maxTarget) * 100));
                      let progressColor = 'bg-emerald-500';
                      let statusText = t.inventory.optimal;

                      if (count < 4) {
                        progressColor = 'bg-rose-500';
                        statusText = t.inventory.criticalStock;
                      } else if (count < 10) {
                        progressColor = 'bg-amber-500';
                        statusText = t.inventory.lowStock;
                      }

                      return (
                        <div key={i} className="glass-card glass-card-interactive p-5 relative overflow-hidden">
                          <div className="flex items-start justify-between mb-3">
                            <span className={`inline-flex items-center whitespace-nowrap px-3 py-1 rounded-xl text-sm font-extrabold border ${getBloodTypeBadge(u.blood_type)}`}>
                              {u.blood_type}
                            </span>

                            {isExpiringSoon && (
                              <span className="inline-flex items-center whitespace-nowrap px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 gap-1">
                                <AlertTriangle className="w-3 h-3" />
                                <span>{daysLeft}d</span>
                              </span>
                            )}
                          </div>

                          <div className="flex items-baseline gap-1.5 mb-3">
                            <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                              {count}
                            </span>
                            <span className="text-xs font-semibold text-slate-500">{t.inventory.unitsReady}</span>
                          </div>

                          <div className="space-y-1.5 mb-3">
                            <div className="w-full h-2 bg-slate-200/70 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${progressColor} rounded-full transition-all duration-500`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-[10px] font-bold text-slate-400">
                              <span>{statusText}</span>
                              <span>{percentage}% {t.inventory.capacity}</span>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                            <span>{t.inventory.avgVolume}</span>
                            <span className="font-bold text-slate-800 font-mono" dir="ltr">
                              {u.total_volume_ml ? `${Math.round(u.total_volume_ml / Math.max(1, count))} mL` : `${Math.round(u.avg_volume_ml || 450)} mL`}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
};
