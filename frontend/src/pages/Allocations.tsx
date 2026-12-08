import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { useLanguage } from '../i18n/LanguageContext';
import { CheckSquare, CheckCircle2, XCircle, Clock, X } from 'lucide-react';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

export const Allocations: React.FC = () => {
  const { t } = useLanguage();
  const [allocations, setAllocations] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedAlloc, setSelectedAlloc] = useState<any>(null);
  const [newStatus, setNewStatus] = useState<string>('completed');
  const [transplantDate, setTransplantDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [updating, setUpdating] = useState<boolean>(false);

  const fetchAllocations = () => {
    setLoading(true);
    apiClient
      .get('/allocations?limit=50')
      .then((res) => setAllocations(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAllocations();
  }, []);

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAlloc) return;

    setUpdating(true);
    try {
      await apiClient.patch(`/allocations/${selectedAlloc.allocation_id}`, {
        surgery_status: newStatus,
        transplant_date: transplantDate,
      });
      setSelectedAlloc(null);
      fetchAllocations();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to update allocation status.');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'transplanted':
      case 'completed':
        return { label: status, className: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 };
      case 'cancelled':
      case 'discarded':
        return { label: status, className: 'bg-rose-50 text-rose-700 border-rose-200', icon: XCircle };
      case 'scheduled':
      default:
        return { label: status || 'scheduled', className: 'bg-blue-50 text-blue-700 border-blue-200', icon: Clock };
    }
  };

  return (
    <ErrorBoundary fallbackTitle="Failed to load Allocations">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span className="p-2 rounded-2xl bg-blue-600 text-white shadow-glass-primary">
              <CheckSquare className="w-5 h-5" />
            </span>
            <span>{t.allocations.title}</span>
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            {t.allocations.subtitle}
          </p>
        </div>

        {loading ? (
          <Skeleton variant="Table" rows={5} />
        ) : allocations.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title={t.allocations.emptyTitle}
            description={t.allocations.emptyDesc}
          />
        ) : (
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="biotech-table">
                <thead>
                  <tr>
                    <th>{t.allocations.colId}</th>
                    <th>{t.allocations.colCycle}</th>
                    <th>{t.allocations.colRecipient}</th>
                    <th>{t.allocations.colOrgan}</th>
                    <th>{t.allocations.colDate}</th>
                    <th>{t.allocations.colStatus}</th>
                    <th>{t.allocations.colAction}</th>
                  </tr>
                </thead>
                <tbody>
                  {allocations.map((a) => {
                    const badge = getStatusBadge(a.surgery_status);
                    const StatusIcon = badge.icon;
                    return (
                      <tr key={a.allocation_id}>
                        <td className="font-mono text-xs font-bold text-slate-900">#{a.allocation_id}</td>
                        <td className="font-mono text-xs text-blue-600 font-semibold">#{a.cycle_id}</td>
                        <td className="font-semibold text-slate-900">
                          {a.patient_name || `#${a.recipient_patient_id}`}
                        </td>
                        <td className="font-mono text-xs text-slate-600">#{a.organ_pair_id || a.organ_id}</td>
                        <td className="font-mono text-xs text-slate-500 whitespace-nowrap">{a.transplant_date || '-'}</td>
                        <td>
                          <span className={`inline-flex items-center whitespace-nowrap gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize ${badge.className}`}>
                            <StatusIcon className="w-3 h-3" />
                            <span>{badge.label}</span>
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={() => {
                              setSelectedAlloc(a);
                              setNewStatus(a.surgery_status || 'completed');
                            }}
                            className="btn-glass-secondary px-3 py-1.5 text-xs whitespace-nowrap"
                          >
                            {t.allocations.updateBtn}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedAlloc && (
          <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card p-6 rounded-[1.75rem] max-w-md w-full space-y-5 bg-white/95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/70">
                <h3 className="text-base font-extrabold text-slate-900">
                  {t.allocations.modalTitle} #{selectedAlloc.allocation_id}
                </h3>
                <button
                  onClick={() => setSelectedAlloc(null)}
                  className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleUpdateStatus} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 ps-2">{t.allocations.surgeryStatus}</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full glass-input px-4 py-2.5 text-xs font-semibold"
                  >
                    <option value="scheduled">scheduled</option>
                    <option value="completed">completed</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 ps-2">{t.allocations.transplantDate}</label>
                  <input
                    type="date"
                    value={transplantDate}
                    onChange={(e) => setTransplantDate(e.target.value)}
                    className="w-full glass-input px-4 py-2.5 text-xs font-semibold"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedAlloc(null)}
                    className="btn-glass-secondary px-4 py-2 text-xs"
                  >
                    {t.allocations.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={updating}
                    className="btn-glass-primary px-5 py-2 text-xs"
                  >
                    {updating ? t.allocations.saving : t.allocations.save}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
};
