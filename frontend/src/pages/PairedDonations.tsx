import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { useLanguage } from '../i18n/LanguageContext';
import { Plus, ArrowRightLeft, X } from 'lucide-react';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { getBloodTypeBadge } from '../utils/persian';

export const PairedDonations: React.FC = () => {
  const { t } = useLanguage();
  const [pairs, setPairs] = useState<any[]>([]);
  const [donors, setDonors] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [compatFilter, setCompatFilter] = useState<string>('all');

  const [form, setForm] = useState({
    donor_id: 1,
    patient_id: 1,
    compatibility_status: 'incompatible_blood',
  });

  const fetchPairs = () => {
    setLoading(true);
    apiClient
      .get('/pairs?limit=50')
      .then((res) => setPairs(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPairs();
    apiClient.get('/donors?limit=50').then((res) => setDonors(res.data)).catch(() => {});
    apiClient.get('/patients?requires_kidney=true&limit=50').then((res) => setPatients(res.data)).catch(() => {});
  }, []);

  const handleAddPair = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/pairs', form);
      setShowAddModal(false);
      fetchPairs();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to register donor-recipient pair.');
    }
  };

  const getIncompatibilityBadge = (status: string) => {
    switch (status) {
      case 'both':
      case 'incompatible_both':
        return { label: `${t.pairs.abo} + ${t.pairs.hla}`, badgeClass: 'bg-rose-50 text-rose-700 border-rose-200' };
      case 'incompatible_hla':
        return { label: t.pairs.hla, badgeClass: 'bg-amber-50 text-amber-700 border-amber-200' };
      case 'incompatible_blood':
      default:
        return { label: t.pairs.abo, badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' };
    }
  };

  const filteredPairs = compatFilter === 'all'
    ? pairs
    : pairs.filter((p) => p.compatibility_status === compatFilter);

  return (
    <ErrorBoundary fallbackTitle="Failed to load Paired Donations">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span className="p-2 rounded-2xl bg-blue-600 text-white shadow-glass-primary">
                <ArrowRightLeft className="w-5 h-5" />
              </span>
              <span>{t.pairs.title}</span>
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {t.pairs.subtitle}
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="btn-glass-primary px-5 py-2.5 text-xs flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.pairs.registerBtn}</span>
          </button>
        </div>

        <div className="glass-card p-3 sm:p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="glass-segmented inline-flex items-center gap-1 overflow-x-auto">
            {[
              { key: 'all', label: t.pairs.allPairs },
              { key: 'incompatible_blood', label: t.pairs.abo },
              { key: 'incompatible_hla', label: t.pairs.hla },
              { key: 'incompatible_both', label: t.pairs.both },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setCompatFilter(f.key)}
                className={`px-4 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                  compatFilter === f.key
                    ? 'glass-segmented-active'
                    : 'text-slate-600 hover:text-slate-900 rounded-full'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-bold text-slate-500 px-2">
            {filteredPairs.length} {t.pairs.pairsCount}
          </span>
        </div>

        {loading ? (
          <Skeleton variant="Card" rows={4} />
        ) : filteredPairs.length === 0 ? (
          <EmptyState
            icon={ArrowRightLeft}
            title={t.pairs.emptyTitle}
            description={t.pairs.emptyDesc}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPairs.map((pair) => {
              const badge = getIncompatibilityBadge(pair.compatibility_status);
              return (
                <div key={pair.pair_id} className="glass-card glass-card-interactive p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold text-slate-900">
                      {t.pairs.pairLabel} #{pair.pair_id}
                    </span>
                    <span className={`inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.badgeClass}`}>
                      {badge.label}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <div className="p-3 rounded-2xl bg-white/80 border border-white flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">{t.pairs.donor}</span>
                        <span className="text-xs font-bold text-slate-900">
                          {pair.donor_name || `#${pair.donor_id}`}
                        </span>
                      </div>
                      <span className={`inline-flex items-center whitespace-nowrap px-2 py-0.5 rounded-md text-xs border ${getBloodTypeBadge(pair.donor_blood_type || 'O+')}`}>
                        {pair.donor_blood_type || 'O+'}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-white/80 border border-white flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">{t.pairs.recipient}</span>
                        <span className="text-xs font-bold text-slate-900">
                          {pair.patient_name || `#${pair.patient_id}`}
                        </span>
                      </div>
                      <span className={`inline-flex items-center whitespace-nowrap px-2 py-0.5 rounded-md text-xs border ${getBloodTypeBadge(pair.patient_blood_type || 'A+')}`}>
                        {pair.patient_blood_type || 'A+'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {showAddModal && (
          <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card p-6 rounded-[1.75rem] max-w-md w-full bg-white/95 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/70">
                <h3 className="text-base font-extrabold text-slate-900">{t.pairs.modalTitle}</h3>
                <button onClick={() => setShowAddModal(false)} className="p-1.5 rounded-full bg-slate-100 text-slate-500">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleAddPair} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 ps-2">{t.pairs.donor}</label>
                  <select
                    value={form.donor_id}
                    onChange={(e) => setForm({ ...form, donor_id: Number(e.target.value) })}
                    className="w-full glass-input px-4 py-2.5 text-xs"
                  >
                    {donors.map((d) => (
                      <option key={d.donor_id} value={d.donor_id}>
                        #{d.donor_id} — {d.full_name} ({d.blood_type})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 ps-2">{t.pairs.patient}</label>
                  <select
                    value={form.patient_id}
                    onChange={(e) => setForm({ ...form, patient_id: Number(e.target.value) })}
                    className="w-full glass-input px-4 py-2.5 text-xs"
                  >
                    {patients.map((p) => (
                      <option key={p.patient_id} value={p.patient_id}>
                        #{p.patient_id} — {p.full_name} ({p.blood_type})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 ps-2">{t.pairs.reason}</label>
                  <select
                    value={form.compatibility_status}
                    onChange={(e) => setForm({ ...form, compatibility_status: e.target.value })}
                    className="w-full glass-input px-4 py-2.5 text-xs"
                  >
                    <option value="incompatible_blood">{t.pairs.abo}</option>
                    <option value="incompatible_hla">{t.pairs.hla}</option>
                    <option value="incompatible_both">{t.pairs.both}</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowAddModal(false)} className="btn-glass-secondary px-4 py-2 text-xs">
                    {t.pairs.cancel}
                  </button>
                  <button type="submit" className="btn-glass-primary px-5 py-2 text-xs">
                    {t.pairs.savePair}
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
