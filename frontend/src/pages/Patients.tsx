import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { useLanguage } from '../i18n/LanguageContext';
import {
  Users,
  Plus,
  X,
  Check,
  Eye,
  EyeOff,
  ChevronRight,
  ChevronLeft,
  Syringe,
  GitBranch,
  Activity,
  Save
} from 'lucide-react';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { PatientStepper } from '../components/stepper/PatientStepper';
import { getBloodTypeBadge } from '../utils/persian';

export const Patients: React.FC = () => {
  const { isRtl, t } = useLanguage();
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  const [activeTab, setActiveTab] = useState<'all' | 'waitlist'>('all');
  const [patients, setPatients] = useState<any[]>([]);
  const [waitlist, setWaitlist] = useState<any[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [hospitalFilter, setHospitalFilter] = useState<string>('');
  const [urgency, setUrgency] = useState<string>('');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [createdCredentials, setCreatedCredentials] = useState<{ username: string; pass: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [journey, setJourney] = useState<any>(null);
  const [journeyLoading, setJourneyLoading] = useState<boolean>(false);
  const [editForm, setEditForm] = useState({
    urgency_level: 2,
    requires_kidney: true,
    requires_blood: true,
    hospital_id: 1,
    hla_profile: '',
    case_stage: 2,
  });
  const [savingCase, setSavingCase] = useState(false);
  const [caseFeedback, setCaseFeedback] = useState<string | null>(null);

  const [form, setForm] = useState({
    national_code: '',
    full_name: '',
    birth_date: '1985-05-10',
    gender: 'M',
    blood_type: 'A+',
    hla_profile: 'HLA-A02-A24-B07-B44-DR04-DR15',
    urgency_level: 2,
    hospital_id: 1,
    requires_kidney: true,
    requires_blood: true,
  });

  const getLocalizedUrgency = (level: number) => {
    if (level === 3) return { label: t.patients.urg3, cls: 'bg-rose-50 text-rose-700 border-rose-200 font-bold' };
    if (level === 2) return { label: t.patients.urg2, cls: 'bg-amber-50 text-amber-700 border-amber-200 font-bold' };
    return { label: t.patients.urg1, cls: 'bg-blue-50 text-blue-700 border-blue-200 font-bold' };
  };

  const fetchPatients = () => {
    setLoading(true);
    let url = '/patients?limit=50';
    if (urgency) url += `&urgency=${urgency}`;

    apiClient
      .get(url)
      .then((res) => {
        let data = res.data;
        if (hospitalFilter) {
          data = data.filter((p: any) => p.hospital_id === parseInt(hospitalFilter, 10));
        }
        setPatients(data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const fetchWaitlist = () => {
    setLoading(true);
    apiClient
      .get('/patients/waitlist')
      .then((res) => setWaitlist(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    apiClient.get('/hospitals').then((res) => setHospitals(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (activeTab === 'all') fetchPatients();
    else fetchWaitlist();
  }, [activeTab, urgency, hospitalFilter]);

  const openPatientCase = async (patientId: number) => {
    setSelectedPatientId(patientId);
    setJourneyLoading(true);
    setCaseFeedback(null);
    try {
      const res = await apiClient.get(`/patients/${patientId}/journey`);
      setJourney(res.data);
      const p = res.data.patient;
      setEditForm({
        urgency_level: p.urgency_level,
        requires_kidney: p.requires_kidney,
        requires_blood: p.requires_blood,
        hospital_id: p.hospital_id,
        hla_profile: p.hla_profile || '',
        case_stage: res.data.stage || 2,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setJourneyLoading(false);
    }
  };

  const handleSavePatientUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) return;
    setSavingCase(true);
    setCaseFeedback(null);
    try {
      await apiClient.patch(`/patients/${selectedPatientId}`, editForm);
      setCaseFeedback('Saved!');
      openPatientCase(selectedPatientId);
      if (activeTab === 'all') fetchPatients();
      else fetchWaitlist();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to update patient.');
    } finally {
      setSavingCase(false);
    }
  };

  const handleQuickTransfusion = async () => {
    if (!selectedPatientId) return;
    setSavingCase(true);
    setCaseFeedback(null);
    try {
      const res = await apiClient.post('/transfusions', {
        patient_id: selectedPatientId,
        staff_id: 1,
      });
      setCaseFeedback(res.data.message || 'FEFO blood unit reserved.');
      openPatientCase(selectedPatientId);
    } catch (err: any) {
      alert(err.response?.data?.detail || err.response?.data?.error || 'No compatible blood unit available.');
    } finally {
      setSavingCase(false);
    }
  };

  const handleAdvanceAllocation = async (status: string) => {
    if (!journey?.allocation) return;
    setSavingCase(true);
    try {
      await apiClient.patch(`/allocations/${journey.allocation.allocation_id}`, {
        surgery_status: status,
        transplant_date: new Date().toISOString().split('T')[0],
      });
      setCaseFeedback(`Updated: ${status}`);
      if (selectedPatientId) openPatientCase(selectedPatientId);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to update allocation.');
    } finally {
      setSavingCase(false);
    }
  };

  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/patients', form);
      setShowAddModal(false);

      const generatedUser = `p_${form.national_code}`;
      const generatedPass = `KBP-${Math.floor(100000 + Math.random() * 900000)}`;
      setCreatedCredentials({ username: generatedUser, pass: generatedPass });

      setForm({
        national_code: '',
        full_name: '',
        birth_date: '1985-05-10',
        gender: 'M',
        blood_type: 'A+',
        hla_profile: 'HLA-A02-A24-B07-B44-DR04-DR15',
        urgency_level: 2,
        hospital_id: 1,
        requires_kidney: true,
        requires_blood: true,
      });

      fetchPatients();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to register patient.');
    }
  };

  const rows = activeTab === 'all' ? patients : waitlist;

  return (
    <ErrorBoundary fallbackTitle="Failed to load Patients">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span className="p-2 rounded-2xl bg-blue-600 text-white shadow-glass-primary">
                <Users className="w-5 h-5" />
              </span>
              <span>{t.patients.title}</span>
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {t.patients.subtitle}
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="btn-glass-primary px-5 py-2.5 text-xs flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.patients.registerBtn}</span>
          </button>
        </div>

        {/* Segmented Tabs + Filters */}
        <div className="glass-card p-3 sm:p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="glass-segmented inline-flex items-center gap-1">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === 'all' ? 'glass-segmented-active' : 'text-slate-600 hover:text-slate-900 rounded-full'
              }`}
            >
              {t.patients.tabAll}
            </button>
            <button
              onClick={() => setActiveTab('waitlist')}
              className={`px-4 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === 'waitlist' ? 'glass-segmented-active' : 'text-slate-600 hover:text-slate-900 rounded-full'
              }`}
            >
              {t.patients.tabWaitlist}
            </button>
          </div>

          {activeTab === 'all' && (
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={hospitalFilter}
                onChange={(e) => setHospitalFilter(e.target.value)}
                className="glass-input px-3.5 py-1.5 text-xs font-semibold"
              >
                <option value="">{t.patients.allHospitals}</option>
                {hospitals.map((h) => (
                  <option key={h.hospital_id} value={h.hospital_id}>{h.name}</option>
                ))}
              </select>

              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className="glass-input px-3.5 py-1.5 text-xs font-semibold"
              >
                <option value="">{t.patients.allUrgencies}</option>
                <option value="3">{t.patients.urg3}</option>
                <option value="2">{t.patients.urg2}</option>
                <option value="1">{t.patients.urg1}</option>
              </select>
            </div>
          )}
        </div>

        {loading ? (
          <Skeleton variant="Table" rows={6} />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={Users}
            title={t.patients.emptyTitle}
            description={t.patients.emptyDesc}
          />
        ) : (
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="biotech-table">
                <thead>
                  <tr>
                    <th>{activeTab === 'waitlist' ? t.patients.colRank : t.patients.colId}</th>
                    <th>{t.patients.colName}</th>
                    <th>{t.patients.colNational}</th>
                    <th>{t.patients.colBlood}</th>
                    <th>{t.patients.colUrgency}</th>
                    <th>{t.patients.colNeeds}</th>
                    <th>{t.patients.colHospital}</th>
                    <th>{t.patients.colManage}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p, idx) => {
                    const urg = getLocalizedUrgency(p.urgency_level);
                    return (
                      <tr
                        key={p.patient_id || idx}
                        onClick={() => openPatientCase(p.patient_id)}
                        className="cursor-pointer"
                      >
                        <td className="font-mono text-xs font-bold text-slate-900 whitespace-nowrap">
                          {activeTab === 'waitlist' ? `#${p.priority_rank || idx + 1}` : `#${p.patient_id}`}
                        </td>
                        <td className="font-bold text-slate-900">{p.full_name}</td>
                        <td className="font-mono text-xs text-slate-500 whitespace-nowrap">{p.national_code || '-'}</td>
                        <td>
                          <span className={`inline-flex items-center whitespace-nowrap px-2 py-0.5 rounded-md text-xs border ${getBloodTypeBadge(p.blood_type)}`}>
                            {p.blood_type}
                          </span>
                        </td>
                        <td>
                          <span className={`inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-[11px] border ${urg.cls}`}>
                            {urg.label}
                          </span>
                        </td>
                        <td className="text-xs text-slate-600 whitespace-nowrap">
                          {[p.requires_kidney && t.patients.kidney, p.requires_blood && t.patients.blood].filter(Boolean).join(' + ') || t.patients.general}
                        </td>
                        <td className="text-xs text-slate-600">{p.hospital_name || '-'}</td>
                        <td>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openPatientCase(p.patient_id);
                            }}
                            className="btn-glass-secondary px-3 py-1 text-xs inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            <span>{t.patients.manageBtn}</span>
                            <Chevron className="w-3.5 h-3.5" />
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

        {/* Patient Case Management Modal */}
        {selectedPatientId !== null && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card p-6 sm:p-8 rounded-[2rem] max-w-4xl w-full bg-[#F7F9FC] max-h-[92vh] overflow-y-auto space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
                <div>
                  <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                    {t.patients.caseHeader} • #{selectedPatientId}
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                    {journey?.patient?.full_name || t.patients.loadingCase}
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedPatientId(null)}
                  className="p-2 rounded-full btn-glass-secondary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {journeyLoading || !journey ? (
                <Skeleton variant="Card" rows={2} />
              ) : (
                <>
                  {caseFeedback && (
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>{caseFeedback}</span>
                    </div>
                  )}

                  <div className="space-y-2">
                    <PatientStepper
                      currentStage={editForm.case_stage}
                      onSelectStage={(stageId) => setEditForm({ ...editForm, case_stage: stageId })}
                    />
                    {editForm.case_stage !== journey.stage && (
                      <p className="text-[11px] font-semibold text-blue-600 ps-2">
                        #{editForm.case_stage} {t.patients.stageHint}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <form onSubmit={handleSavePatientUpdate} className="glass-card p-5 space-y-4">
                      <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-blue-600" />
                        <span>{t.patients.updateSection}</span>
                      </h3>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1 ps-2">{t.patients.urgencyLabel}</label>
                          <select
                            value={editForm.urgency_level}
                            onChange={(e) => setEditForm({ ...editForm, urgency_level: Number(e.target.value) })}
                            className="w-full glass-input px-3.5 py-2 text-xs font-semibold"
                          >
                            <option value={1}>{t.patients.urg1}</option>
                            <option value={2}>{t.patients.urg2}</option>
                            <option value={3}>{t.patients.urg3}</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1 ps-2">{t.patients.hospitalLabel}</label>
                          <select
                            value={editForm.hospital_id}
                            onChange={(e) => setEditForm({ ...editForm, hospital_id: Number(e.target.value) })}
                            className="w-full glass-input px-3.5 py-2 text-xs font-semibold"
                          >
                            {hospitals.map((h) => (
                              <option key={h.hospital_id} value={h.hospital_id}>{h.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1 ps-2">{t.patients.hlaLabel}</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={editForm.hla_profile}
                          onChange={(e) => setEditForm({ ...editForm, hla_profile: e.target.value })}
                          className="w-full glass-input px-3.5 py-2 text-xs font-mono"
                        />
                      </div>

                      <div className="flex items-center gap-5 ps-2">
                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <input
                            type="checkbox"
                            checked={editForm.requires_kidney}
                            onChange={(e) => setEditForm({ ...editForm, requires_kidney: e.target.checked })}
                            className="rounded text-blue-600"
                          />
                          <span>{t.patients.reqKidney}</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <input
                            type="checkbox"
                            checked={editForm.requires_blood}
                            onChange={(e) => setEditForm({ ...editForm, requires_blood: e.target.checked })}
                            className="rounded text-blue-600"
                          />
                          <span>{t.patients.reqBlood}</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={savingCase}
                        className="w-full btn-glass-primary py-2.5 text-xs flex items-center justify-center gap-2"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{savingCase ? t.patients.saving : t.patients.saveChanges}</span>
                      </button>
                    </form>

                    <div className="glass-card p-5 space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                          <GitBranch className="w-4 h-4 text-indigo-600" />
                          <span>{t.patients.advanceSection}</span>
                        </h3>

                        <div className="p-3 rounded-2xl bg-white/80 border border-white text-xs space-y-1.5">
                          <div className="flex justify-between gap-2">
                            <span className="text-slate-500">{t.patients.colNational}:</span>
                            <span className="font-mono font-bold text-slate-900">{journey.patient.national_code}</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-slate-500">{t.patients.pairedPool}:</span>
                            <span className="font-bold text-slate-900">
                              {journey.pair ? `#${journey.pair.pair_id} (${journey.pair.donor_name})` : t.patients.notPaired}
                            </span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-slate-500">{t.patients.exchangeCycle}:</span>
                            <span className="font-bold text-blue-600">
                              {journey.cycle ? `#${journey.cycle.cycle_id} (${journey.cycle.status})` : t.patients.noCycle}
                            </span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-slate-500">{t.patients.allocation}:</span>
                            <span className="font-bold text-emerald-700 capitalize">
                              {journey.allocation ? journey.allocation.surgery_status : t.patients.none}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {journey.patient.requires_blood && (
                          <button
                            type="button"
                            onClick={handleQuickTransfusion}
                            disabled={savingCase}
                            className="w-full btn-glass-secondary py-2.5 text-xs flex items-center justify-center gap-2"
                          >
                            <Syringe className="w-3.5 h-3.5 text-blue-600" />
                            <span>{t.patients.reserveBlood}</span>
                          </button>
                        )}

                        {journey.allocation && journey.allocation.surgery_status === 'scheduled' && (
                          <button
                            type="button"
                            onClick={() => handleAdvanceAllocation('completed')}
                            disabled={savingCase}
                            className="w-full btn-glass-primary py-2.5 text-xs flex items-center justify-center gap-2"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{t.patients.markCompleted}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Add Patient Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card p-6 rounded-[1.75rem] max-w-lg w-full bg-white/95 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/70">
                <h3 className="text-base font-extrabold text-slate-900">{t.patients.modalTitle}</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddPatient} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 ps-2">{t.patients.colName}</label>
                    <input
                      type="text"
                      required
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                      className="w-full glass-input px-4 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 ps-2">{t.patients.colNational}</label>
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
                    <label className="block text-xs font-bold text-slate-700 mb-1 ps-2">{t.patients.colBlood}</label>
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
                    <label className="block text-xs font-bold text-slate-700 mb-1 ps-2">{t.patients.urgencyLabel}</label>
                    <select
                      value={form.urgency_level}
                      onChange={(e) => setForm({ ...form, urgency_level: Number(e.target.value) })}
                      className="w-full glass-input px-4 py-2 text-xs"
                    >
                      <option value={1}>{t.patients.urg1}</option>
                      <option value={2}>{t.patients.urg2}</option>
                      <option value={3}>{t.patients.urg3}</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setShowAddModal(false)} className="btn-glass-secondary px-4 py-2 text-xs">
                    {t.patients.cancel}
                  </button>
                  <button type="submit" className="btn-glass-primary px-5 py-2 text-xs">
                    {t.patients.savePatient}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Credentials Modal */}
        {createdCredentials && (
          <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card p-6 rounded-[1.75rem] max-w-sm w-full bg-white/95 space-y-4">
              <h3 className="text-base font-extrabold text-slate-900">{t.patients.credTitle}</h3>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs font-mono" dir="ltr">
                <div className="flex justify-between">
                  <span className="text-slate-500">Username:</span>
                  <span className="font-bold text-slate-900">{createdCredentials.username}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Password:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">
                      {showPassword ? createdCredentials.pass : '••••••••'}
                    </span>
                    <button onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-slate-700">
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setCreatedCredentials(null)}
                className="w-full btn-glass-primary py-2.5 text-xs flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{t.patients.done}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
};
