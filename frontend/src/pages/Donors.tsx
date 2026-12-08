import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { useLanguage } from '../i18n/LanguageContext';
import { Plus, Search, Heart, X } from 'lucide-react';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { getBloodTypeBadge } from '../utils/persian';

export const Donors: React.FC = () => {
  const { t } = useLanguage();
  const [donors, setDonors] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [bloodType, setBloodType] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  const [form, setForm] = useState({
    national_code: '',
    full_name: '',
    birth_date: '1995-01-01',
    gender: 'M',
    blood_type: 'O+',
    hla_profile: 'HLA-A02-A24-B07-B44-DR04-DR15',
    is_organ_donor: false,
    contact_phone: '',
  });

  const fetchDonors = () => {
    setLoading(true);
    let url = '/donors?limit=50';
    if (bloodType) url += `&blood_type=${encodeURIComponent(bloodType)}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;

    apiClient
      .get(url)
      .then((res) => setDonors(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDonors();
  }, [bloodType]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDonors();
  };

  const handleAddDonor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/donors', form);
      setShowAddModal(false);
      setForm({
        national_code: '',
        full_name: '',
        birth_date: '1995-01-01',
        gender: 'M',
        blood_type: 'O+',
        hla_profile: 'HLA-A02-A24-B07-B44-DR04-DR15',
        is_organ_donor: false,
        contact_phone: '',
      });
      fetchDonors();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to register donor.');
    }
  };

  return (
    <ErrorBoundary fallbackTitle="Failed to load Donors">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span className="p-2 rounded-2xl bg-blue-600 text-white shadow-glass-primary">
                <Heart className="w-5 h-5" />
              </span>
              <span>{t.donors.title}</span>
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {t.donors.subtitle}
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="btn-glass-primary px-5 py-2.5 text-xs flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.donors.registerBtn}</span>
          </button>
        </div>

        <div className="glass-card p-4 flex flex-wrap items-center justify-between gap-3">
          <form onSubmit={handleSearchSubmit} className="flex-1 min-w-[240px] relative">
            <Search className="w-4 h-4 text-slate-400 absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.donors.searchPlaceholder}
              className="w-full glass-input ps-11 pe-4 py-2 text-xs font-medium"
            />
          </form>

          <select
            value={bloodType}
            onChange={(e) => setBloodType(e.target.value)}
            className="glass-input px-4 py-2 text-xs font-semibold"
          >
            <option value="">{t.donors.allBlood}</option>
            {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <Skeleton variant="Table" rows={6} />
        ) : donors.length === 0 ? (
          <EmptyState
            icon={Heart}
            title={t.donors.emptyTitle}
            description={t.donors.emptyDesc}
          />
        ) : (
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="biotech-table">
                <thead>
                  <tr>
                    <th>{t.donors.colId}</th>
                    <th>{t.donors.colName}</th>
                    <th>{t.donors.colNational}</th>
                    <th>{t.donors.colBlood}</th>
                    <th>{t.donors.colOrgan}</th>
                    <th>{t.donors.colLast}</th>
                    <th>{t.donors.colPhone}</th>
                  </tr>
                </thead>
                <tbody>
                  {donors.map((d) => (
                    <tr key={d.donor_id}>
                      <td className="font-mono text-xs font-bold text-slate-900">#{d.donor_id}</td>
                      <td className="font-bold text-slate-900">{d.full_name}</td>
                      <td className="font-mono text-xs text-slate-500">{d.national_code}</td>
                      <td>
                        <span className={`inline-flex items-center whitespace-nowrap px-2 py-0.5 rounded-md text-xs border ${getBloodTypeBadge(d.blood_type)}`}>
                          {d.blood_type}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            d.is_organ_donor
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {d.is_organ_donor ? t.donors.kidneyBlood : t.donors.bloodOnly}
                        </span>
                      </td>
                      <td className="font-mono text-xs text-slate-500 whitespace-nowrap">{d.last_donation_date || t.donors.never}</td>
                      <td className="font-mono text-xs text-slate-500 whitespace-nowrap">{d.contact_phone || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {showAddModal && (
          <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card p-6 rounded-[1.75rem] max-w-lg w-full bg-white/95 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/70">
                <h3 className="text-base font-extrabold text-slate-900">{t.donors.modalTitle}</h3>
                <button onClick={() => setShowAddModal(false)} className="p-1.5 rounded-full bg-slate-100 text-slate-500">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleAddDonor} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 ps-2">{t.donors.colName}</label>
                    <input
                      type="text"
                      required
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                      className="w-full glass-input px-4 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 ps-2">{t.donors.colNational}</label>
                    <input
                      type="text"
                      required
                      pattern="\d{10}"
                      value={form.national_code}
                      onChange={(e) => setForm({ ...form, national_code: e.target.value })}
                      className="w-full glass-input px-4 py-2 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 ps-2">{t.donors.colBlood}</label>
                    <select
                      value={form.blood_type}
                      onChange={(e) => setForm({ ...form, blood_type: e.target.value })}
                      className="w-full glass-input px-4 py-2 text-xs"
                    >
                      {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 ps-2">{t.donors.colPhone}</label>
                    <input
                      type="text"
                      value={form.contact_phone}
                      onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                      className="w-full glass-input px-4 py-2 text-xs font-mono"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 ps-2">
                  <input
                    type="checkbox"
                    checked={form.is_organ_donor}
                    onChange={(e) => setForm({ ...form, is_organ_donor: e.target.checked })}
                    className="rounded text-blue-600"
                  />
                  <span>{t.donors.livingKidney}</span>
                </label>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowAddModal(false)} className="btn-glass-secondary px-4 py-2 text-xs">
                    {t.donors.cancel}
                  </button>
                  <button type="submit" className="btn-glass-primary px-5 py-2 text-xs">
                    {t.donors.saveDonor}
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
