import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../i18n/LanguageContext';
import {
  RefreshCw,
  User,
  Calendar,
  ShieldCheck,
  Activity,
  BadgeCheck
} from 'lucide-react';
import { PatientStepper } from '../components/stepper/PatientStepper';
import { CycleGraph } from '../components/cycles/CycleGraph';
import { Skeleton } from '../components/common/Skeleton';

export const PatientPortal: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [journey, setJourney] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadStatus = async () => {
    const pid = user?.patient_id || 1;
    setIsRefreshing(true);
    try {
      const res = await apiClient.get(`/patients/${pid}/journey`);
      setJourney(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadStatus();
    }
  }, [user?.patient_id]);

  if (loading) {
    return <Skeleton variant="Card" rows={3} />;
  }

  const p = journey?.patient;
  const stage = journey?.stage || 2;

  return (
    <div className="space-y-6 pb-10">
      {/* Header Banner */}
      <div className="glass-card p-6 md:p-8 rounded-[1.75rem] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-blue-600">
            <User className="w-7 h-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {t.portal.title} <span className="text-blue-600">{p?.full_name || user?.username}</span>
              </h1>
              {p?.national_code && (
                <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200/70 font-mono whitespace-nowrap">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  <span>{p.national_code}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-medium">
              {p?.hospital_name || t.portal.assignedCenter} • {t.portal.waitingSince} {p?.waiting_since || '-'}
            </p>
          </div>
        </div>

        <button
          onClick={loadStatus}
          disabled={isRefreshing}
          className="btn-glass-secondary px-4 py-2.5 text-xs flex items-center gap-2 whitespace-nowrap"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
          <span>{t.portal.refresh}</span>
        </button>
      </div>

      {/* Live 7-Stage Stepper */}
      <PatientStepper currentStage={stage} />

      {/* Case Details + Matched Cycle */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-4">
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              <span>{t.portal.clinicalProfile}</span>
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-white/80 border border-white">
                <span className="text-[10px] font-bold text-slate-400 uppercase">{t.portal.bloodType}</span>
                <div className="text-lg font-extrabold text-slate-900 mt-0.5">{p?.blood_type || '-'}</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/80 border border-white">
                <span className="text-[10px] font-bold text-slate-400 uppercase">{t.portal.urgency}</span>
                <div className="text-lg font-extrabold text-blue-600 mt-0.5">
                  {t.portal.level} {p?.urgency_level || 1}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-white/80 border border-white col-span-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase">{t.portal.hlaProfile}</span>
                <div className="text-xs font-mono font-bold text-slate-700 mt-1" dir="ltr">
                  {p?.hla_profile || t.portal.notSpecified}
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600" />
              <span>{t.portal.allocPairing}</span>
            </h3>
            {journey?.allocation ? (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2.5 rounded-xl">
                <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                <span>
                  {t.portal.surgeryStatus}: {journey.allocation.surgery_status} ({journey.allocation.transplant_date || t.portal.pendingDate})
                </span>
              </div>
            ) : journey?.pair ? (
              <p className="text-xs text-slate-600 leading-relaxed">
                {t.portal.pairedWith} <strong>{journey.pair.donor_name}</strong> ({journey.pair.donor_blood_type}). {t.portal.waitingConfirm}
              </p>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed">
                {t.portal.activeWaitlist}
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-8 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200/70">
            <h3 className="text-sm font-extrabold text-slate-900">
              {journey?.cycle ? `${t.portal.matchedCycle} #${journey.cycle.cycle_id}` : t.portal.cycleStatus}
            </h3>
            {journey?.cycle && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
                {journey.cycle.cycle_size}{t.portal.wayExchange}
              </span>
            )}
          </div>

          {journey?.cycle_members?.length > 0 ? (
            <div className="bg-[#EFF2F7]/70 rounded-2xl p-4 border border-white" dir="ltr">
              <CycleGraph
                members={journey.cycle_members}
                cycleId={journey.cycle.cycle_id}
                score={journey.cycle.total_survival_score}
              />
            </div>
          ) : (
            <div className="bg-[#EFF2F7]/70 rounded-2xl p-10 border border-white text-center text-xs text-slate-500">
              {t.portal.noCycleYet}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
