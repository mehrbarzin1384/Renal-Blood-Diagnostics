import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { useLanguage } from '../i18n/LanguageContext';
import { Syringe, AlertCircle, CheckCircle, Sparkles, Droplet } from 'lucide-react';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { getBloodTypeBadge } from '../utils/persian';

export const Transfusions: React.FC = () => {
  const { t } = useLanguage();
  const [transfusions, setTransfusions] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [booking, setBooking] = useState<boolean>(false);
  const [selectedPatientId, setSelectedPatientId] = useState<number | ''>('');
  const [staffId] = useState<number>(1);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchTransfusions = () => {
    setLoading(true);
    apiClient
      .get('/transfusions?limit=50')
      .then((res) => setTransfusions(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTransfusions();
    apiClient
      .get('/patients?requires_blood=true&limit=50')
      .then((res) => setPatients(res.data))
      .catch(() => {});
  }, []);

  const handleBookTransfusion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) return;

    setBooking(true);
    setMessage(null);
    try {
      const res = await apiClient.post('/transfusions', {
        patient_id: Number(selectedPatientId),
        staff_id: Number(staffId),
      });
      setMessage({ text: res.data.message || 'Blood unit allocated atomically via FEFO.', type: 'success' });
      setSelectedPatientId('');
      fetchTransfusions();
    } catch (err: any) {
      const detail = err.response?.data?.detail || err.response?.data?.error || 'Failed to book transfusion.';
      setMessage({ text: detail, type: 'error' });
    } finally {
      setBooking(false);
    }
  };

  const selectedPatientObj = patients.find((p) => p.patient_id === Number(selectedPatientId));

  return (
    <ErrorBoundary fallbackTitle="Failed to load Transfusions">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span className="p-2 rounded-2xl bg-blue-600 text-white shadow-glass-primary">
              <Syringe className="w-5 h-5" />
            </span>
            <span>{t.transfusions.title}</span>
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            {t.transfusions.subtitle}
          </p>
        </div>

        {message && (
          <div
            className={`p-4 rounded-2xl flex items-center gap-3 text-xs font-semibold ${
              message.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border border-rose-200 text-rose-800'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200/70">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-extrabold text-slate-900">
              {t.transfusions.bookTitle}
            </h2>
          </div>

          <form onSubmit={handleBookTransfusion} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-7">
              <label className="block text-xs font-bold text-slate-700 mb-1.5 ps-2">
                {t.transfusions.selectPatient}
              </label>
              <select
                required
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value ? Number(e.target.value) : '')}
                className="w-full glass-input px-4 py-2.5 text-xs font-semibold"
              >
                <option value="">{t.transfusions.choosePatient}</option>
                {patients.map((p) => (
                  <option key={p.patient_id} value={p.patient_id}>
                    #{p.patient_id} — {p.full_name} ({p.blood_type})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              {selectedPatientObj ? (
                <div className="px-4 py-2 rounded-full bg-white/80 border border-slate-200 text-center">
                  <span className="text-[10px] text-slate-400 block">{t.transfusions.bloodType}</span>
                  <span className="text-xs font-extrabold text-blue-600">{selectedPatientObj.blood_type}</span>
                </div>
              ) : (
                <div className="px-4 py-2 rounded-full bg-slate-100/70 text-center text-[11px] text-slate-400 whitespace-nowrap">
                  {t.transfusions.noPatient}
                </div>
              )}
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={booking || !selectedPatientId}
                className="w-full btn-glass-primary py-2.5 px-5 text-xs flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Droplet className="w-4 h-4 flex-shrink-0" />
                <span>{booking ? t.transfusions.allocating : t.transfusions.reserveBtn}</span>
              </button>
            </div>
          </form>
        </div>

        {loading ? (
          <Skeleton variant="Table" rows={5} />
        ) : transfusions.length === 0 ? (
          <EmptyState
            icon={Syringe}
            title={t.transfusions.emptyTitle}
            description={t.transfusions.emptyDesc}
          />
        ) : (
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="biotech-table">
                <thead>
                  <tr>
                    <th>{t.transfusions.colId}</th>
                    <th>{t.transfusions.colPatient}</th>
                    <th>{t.transfusions.colUnit}</th>
                    <th>{t.transfusions.colVolume}</th>
                    <th>{t.transfusions.colDate}</th>
                    <th>{t.transfusions.colStatus}</th>
                  </tr>
                </thead>
                <tbody>
                  {transfusions.map((tRow) => (
                    <tr key={tRow.transfusion_id}>
                      <td className="font-mono text-xs font-bold text-slate-900">#{tRow.transfusion_id}</td>
                      <td className="font-semibold text-slate-900">{tRow.patient_name || `#${tRow.patient_id}`}</td>
                      <td>
                        <span className={`inline-flex items-center whitespace-nowrap px-2 py-0.5 rounded-md text-xs border ${getBloodTypeBadge(tRow.blood_type || 'O+')}`} dir="ltr">
                          {tRow.blood_type || 'Unit'} #{tRow.blood_unit_donation_id}-{tRow.blood_unit_fraction_no}
                        </span>
                      </td>
                      <td className="font-mono text-xs whitespace-nowrap" dir="ltr">{tRow.volume_transfused || 450} mL</td>
                      <td className="font-mono text-xs text-slate-500 whitespace-nowrap">
                        {tRow.transfusion_time ? new Date(tRow.transfusion_time).toLocaleDateString('en-US') : '-'}
                      </td>
                      <td>
                        <span className={`inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          tRow.reaction
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}>
                          {tRow.reaction ? t.transfusions.reaction : t.transfusions.completed}
                        </span>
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
