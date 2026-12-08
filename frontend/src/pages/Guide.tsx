import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import {
  BookOpen,
  Users,
  ArrowRightLeft,
  GitBranch,
  Droplet,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

const STEP_ICONS = [Users, ArrowRightLeft, GitBranch, Droplet, CheckCircle2];

export const Guide: React.FC = () => {
  const { isRtl, t } = useLanguage();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
          <span className="p-2 rounded-2xl bg-blue-600 text-white shadow-glass-primary">
            <BookOpen className="w-5 h-5" />
          </span>
          <span>{t.guide.title}</span>
        </h1>
        <p className="text-xs text-slate-500 font-medium mt-1">
          {t.guide.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {t.guide.steps.map((s, idx) => {
          const Icon = STEP_ICONS[idx] || BookOpen;
          return (
            <div key={s.num} className="glass-card glass-card-interactive p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200/70">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs font-extrabold text-slate-300">STEP {s.num}</span>
                </div>
                <h2 className="text-base font-extrabold text-slate-900">{s.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
              </div>

              <div>
                <Link
                  to={s.link}
                  className="btn-glass-secondary px-4 py-2 text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>{s.linkLabel}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="glass-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex-shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              {t.guide.isolationTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-2xl">
              {t.guide.isolationDesc}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
