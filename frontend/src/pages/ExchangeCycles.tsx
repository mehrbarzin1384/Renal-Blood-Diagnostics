import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { useLanguage } from '../i18n/LanguageContext';
import { CycleGraph } from '../components/cycles/CycleGraph';
import { Sparkles, CheckCircle2, RefreshCw, GitBranch } from 'lucide-react';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

export const ExchangeCycles: React.FC = () => {
  const { t } = useLanguage();
  const [cycles, setCycles] = useState<any[]>([]);
  const [selectedCycle, setSelectedCycle] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [detecting, setDetecting] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<string>('candidate');
  const [detectResults, setDetectResults] = useState<any[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const fetchCycles = () => {
    setLoading(true);
    apiClient
      .get(`/cycles?status_filter=${statusFilter}`)
      .then((res) => setCycles(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCycles();
  }, [statusFilter]);

  const handleDetect = async () => {
    setDetecting(true);
    setMessage(null);
    try {
      const res = await apiClient.post('/cycles/detect?max_size=4');
      setDetectResults(res.data);
      setMessage(`${res.data.length} cycles detected via SQL fn_find_exchange_cycles.`);
    } catch {
      alert('Failed to run live cycle detection.');
    } finally {
      setDetecting(false);
    }
  };

  const handleGenerate = async () => {
    setDetecting(true);
    setMessage(null);
    try {
      const res = await apiClient.post('/cycles/generate?max_cycles=10&max_size=4');
      setMessage(res.data.message);
      setStatusFilter('candidate');
      fetchCycles();
    } catch {
      alert('Failed to materialize exchange cycles.');
    } finally {
      setDetecting(false);
    }
  };

  const handleAcceptCycle = async (cycleId: number) => {
    if (!confirm(`Approve Cycle #${cycleId}?`)) return;
    try {
      const res = await apiClient.post(`/cycles/${cycleId}/accept`);
      setMessage(res.data.message || `Cycle #${cycleId} approved.`);
      fetchCycles();
      if (selectedCycle?.cycle_id === cycleId) setSelectedCycle(null);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to accept cycle.');
    }
  };

  const handleViewCycleDetails = async (cycleId: number) => {
    try {
      const res = await apiClient.get(`/cycles/${cycleId}`);
      setSelectedCycle({
        ...(res.data.cycle || res.data),
        members: res.data.members || [],
      });
    } catch {
      alert('Failed to load cycle details.');
    }
  };

  const handleRejectCycle = async (cycleId: number) => {
    if (!confirm(`Reject Cycle #${cycleId}?`)) return;
    try {
      const res = await apiClient.post(`/cycles/${cycleId}/reject`);
      setMessage(res.data.message || `Cycle #${cycleId} rejected.`);
      fetchCycles();
      if (selectedCycle?.cycle_id === cycleId) setSelectedCycle(null);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to reject cycle.');
    }
  };

  const handleCompleteCycle = async (cycleId: number) => {
    if (!confirm(`Complete Cycle #${cycleId}?`)) return;
    try {
      const res = await apiClient.post(`/cycles/${cycleId}/complete`);
      setMessage(res.data.message || `Cycle #${cycleId} completed.`);
      fetchCycles();
      if (selectedCycle?.cycle_id === cycleId) setSelectedCycle(null);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to complete cycle.');
    }
  };

  const statuses = [
    { key: 'candidate', label: t.cycles.candidate },
    { key: 'active', label: t.cycles.active },
    { key: 'completed', label: t.cycles.completed },
    { key: 'failed', label: t.cycles.rejected },
  ];

  return (
    <ErrorBoundary fallbackTitle="Failed to load Exchange Cycles">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span className="p-2 rounded-2xl bg-blue-600 text-white shadow-glass-primary">
                <GitBranch className="w-5 h-5" />
              </span>
              <span>{t.cycles.title}</span>
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {t.cycles.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleDetect}
              disabled={detecting}
              className="btn-glass-secondary px-4 py-2.5 text-xs flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>{detecting ? t.cycles.runningCte : t.cycles.liveDetect}</span>
            </button>
            <button
              onClick={handleGenerate}
              disabled={detecting}
              className="btn-glass-primary px-5 py-2.5 text-xs flex items-center gap-2 whitespace-nowrap"
            >
              <RefreshCw className={`w-4 h-4 ${detecting ? 'animate-spin' : ''}`} />
              <span>{t.cycles.materialize}</span>
            </button>
          </div>
        </div>

        {message && (
          <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {detectResults && (
          <div className="glass-card p-6 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/70">
              <span className="text-xs font-extrabold text-slate-900 font-mono">
                fn_find_exchange_cycles(4)
              </span>
              <button
                onClick={() => setDetectResults(null)}
                className="text-xs font-semibold text-slate-400 hover:text-slate-700"
              >
                {t.cycles.dismiss}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3" dir="ltr">
              {detectResults.slice(0, 6).map((r, i) => (
                <div key={i} className="bg-white/80 p-3.5 rounded-2xl border border-slate-200/70 text-xs space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-900">Length: {r.cycle_size}</span>
                    <span className="text-blue-600">Urgency: {r.total_urgency}</span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-500">
                    [{r.cycle_path?.join(' → ')}]
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="glass-card p-3 sm:p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="glass-segmented inline-flex items-center gap-1 overflow-x-auto">
            {statuses.map((st) => (
              <button
                key={st.key}
                onClick={() => setStatusFilter(st.key)}
                className={`px-4 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                  statusFilter === st.key
                    ? 'glass-segmented-active'
                    : 'text-slate-600 hover:text-slate-900 rounded-full'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-bold text-slate-500 px-2">
            {t.cycles.total} {cycles.length} {t.cycles.cyclesWord}
          </span>
        </div>

        {selectedCycle && (
          <div className="glass-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/70">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  #{selectedCycle.cycle_id}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 font-mono">
                  {selectedCycle.cycle_size}-way • Score: {selectedCycle.total_survival_score}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {selectedCycle.status === 'candidate' && (
                  <button
                    onClick={() => handleAcceptCycle(selectedCycle.cycle_id)}
                    className="btn-glass-primary px-4 py-2 text-xs whitespace-nowrap"
                  >
                    {t.cycles.approveAlloc}
                  </button>
                )}
                <button
                  onClick={() => setSelectedCycle(null)}
                  className="btn-glass-secondary px-4 py-2 text-xs whitespace-nowrap"
                >
                  {t.cycles.close}
                </button>
              </div>
            </div>

            <div className="bg-[#EFF2F7]/70 rounded-2xl p-4 border border-white flex items-center justify-center min-h-[360px]" dir="ltr">
              <CycleGraph
                members={selectedCycle.members}
                cycleId={selectedCycle.cycle_id}
                score={selectedCycle.total_survival_score}
              />
            </div>
          </div>
        )}

        {loading ? (
          <Skeleton variant="Table" rows={5} />
        ) : cycles.length === 0 ? (
          <EmptyState
            icon={GitBranch}
            title={t.cycles.emptyTitle}
            description={t.cycles.emptyDesc}
            actionLabel={t.cycles.materialize}
            onAction={handleGenerate}
          />
        ) : (
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="biotech-table">
                <thead>
                  <tr>
                    <th>{t.cycles.colId}</th>
                    <th>{t.cycles.colSize}</th>
                    <th>{t.cycles.colStatus}</th>
                    <th>{t.cycles.colScore}</th>
                    <th>{t.cycles.colCreated}</th>
                    <th>{t.cycles.colActions}</th>
                  </tr>
                </thead>
                <tbody>
                  {cycles.map((c) => (
                    <tr key={c.cycle_id}>
                      <td className="font-mono text-xs font-bold text-slate-900">#{c.cycle_id}</td>
                      <td>
                        <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                          {c.cycle_size}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                            c.status === 'candidate'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : c.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="font-bold text-slate-900 tabular-nums">{c.total_survival_score}</td>
                      <td className="text-xs text-slate-500 font-mono whitespace-nowrap">
                        {c.created_at ? new Date(c.created_at).toLocaleDateString('en-US') : '-'}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewCycleDetails(c.cycle_id)}
                            className="btn-glass-secondary px-3 py-1.5 text-xs whitespace-nowrap"
                          >
                            {t.cycles.viewGraph}
                          </button>
                          {c.status === 'candidate' && (
                            <>
                              <button
                                onClick={() => handleAcceptCycle(c.cycle_id)}
                                className="btn-glass-primary px-3 py-1.5 text-xs whitespace-nowrap"
                              >
                                {t.cycles.approve}
                              </button>
                              <button
                                onClick={() => handleRejectCycle(c.cycle_id)}
                                className="px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors whitespace-nowrap"
                              >
                                {t.cycles.reject}
                              </button>
                            </>
                          )}
                          {c.status === 'active' && (
                            <button
                              onClick={() => handleCompleteCycle(c.cycle_id)}
                              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors whitespace-nowrap"
                            >
                              {t.cycles.complete}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
};
