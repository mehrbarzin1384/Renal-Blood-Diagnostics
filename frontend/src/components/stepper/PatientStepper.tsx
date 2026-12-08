import React from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  UserPlus,
  Clock,
  Users,
  GitBranch,
  CheckCircle,
  Calendar,
  Heart,
  Check
} from 'lucide-react';

const STAGE_ICONS = [UserPlus, Clock, Users, GitBranch, CheckCircle, Calendar, Heart];

interface PatientStepperProps {
  currentStage?: number;
  onSelectStage?: (stageId: number) => void;
  className?: string;
}

export const PatientStepper: React.FC<PatientStepperProps> = ({
  currentStage = 4,
  onSelectStage,
  className = '',
}) => {
  const { isRtl, t } = useLanguage();
  const stages = t.stepper.stages;
  const activeStage = stages[currentStage - 1];
  const progressPct = Math.min(100, ((currentStage - 1) / (stages.length - 1)) * 100);

  return (
    <div className={`glass-card p-6 md:p-8 rounded-[1.75rem] ${className}`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pb-5 border-b border-slate-200/70">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold mb-2">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>{t.stepper.badge}</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            {t.stepper.title}
          </h2>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full btn-glass-secondary text-xs whitespace-nowrap">
          <span className="text-slate-500">{t.stepper.currentStage}</span>
          <span className="text-blue-600 font-bold">
            {currentStage} {t.stepper.of} 7 — {activeStage?.label}
          </span>
        </div>
      </div>

      <div className="relative">
        <div className="hidden md:block absolute top-6 left-8 right-8 h-1 bg-slate-200/80 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r from-blue-600 to-sky-400 rounded-full transition-all duration-700 ease-out ${
              isRtl ? 'ms-auto' : ''
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-7 gap-5 md:gap-2 relative z-10">
          {stages.map((stage, idx) => {
            const isCompleted = stage.id < currentStage;
            const isActive = stage.id === currentStage;
            const Icon = STAGE_ICONS[idx] || Heart;

            return (
              <div
                key={stage.id}
                onClick={() => onSelectStage && onSelectStage(stage.id)}
                className={`flex md:flex-col items-center gap-3 md:gap-2.5 text-start md:text-center group ${
                  onSelectStage ? 'cursor-pointer' : ''
                }`}
              >
                <div className="relative flex-shrink-0">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                      isActive
                        ? 'btn-glass-primary scale-105'
                        : isCompleted
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-white text-slate-400 border border-slate-200 group-hover:border-blue-300 shadow-sm'
                    }`}
                  >
                    {isCompleted ? <Check className="w-5 h-5 stroke-[2.5]" /> : <Icon className="w-5 h-5" />}
                  </div>

                  <div
                    className={`absolute -bottom-1 -end-1 w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center border ${
                      isActive
                        ? 'bg-blue-600 text-white border-white'
                        : isCompleted
                        ? 'bg-emerald-600 text-white border-white'
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}
                  >
                    {stage.id}
                  </div>
                </div>

                <div className="flex-1 md:flex-initial">
                  <div
                    className={`text-xs font-bold transition-colors ${
                      isActive ? 'text-blue-600' : isCompleted ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    {stage.label}
                  </div>
                  <div className="text-[11px] text-slate-400 hidden md:block mt-0.5 max-w-[95px] mx-auto leading-tight">
                    {stage.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
