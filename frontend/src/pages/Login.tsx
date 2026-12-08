import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../i18n/LanguageContext';
import { apiClient } from '../api/client';
import { ShieldCheck, Lock, User, ArrowRight, ArrowLeft, Activity, BadgeCheck, Globe } from 'lucide-react';

export const Login: React.FC = () => {
  const [mode, setMode] = useState<'staff' | 'national'>('staff');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nationalCode, setNationalCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { lang, isRtl, setLang, t } = useLanguage();
  const navigate = useNavigate();

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const handleStaffLogin = async (u = username, p = password) => {
    setError(null);
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/login', { username: u, password: p });
      login(res.data.access_token, {
        user_id: res.data.user_id,
        username: res.data.username,
        role: res.data.role,
        hospital_id: res.data.hospital_id,
      });

      if (res.data.role === 'patient' || res.data.role === 'coordinator') {
        navigate('/portal');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || t.login.errInvalid);
    } finally {
      setLoading(false);
    }
  };

  const handleNationalLogin = async (nc = nationalCode) => {
    setError(null);
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/national-login', { national_code: nc });
      login(res.data.access_token, {
        user_id: res.data.user_id,
        username: res.data.username,
        role: res.data.role,
        hospital_id: res.data.hospital_id,
        patient_id: res.data.patient_id,
        national_code: res.data.national_code,
      });
      navigate('/portal');
    } catch (err: any) {
      setError(err.response?.data?.detail || t.login.errNational);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EFF2F7] text-slate-900 flex flex-col justify-between p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      <div className="absolute -top-[15%] -right-[10%] w-[640px] h-[640px] bg-blue-200/40 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-[15%] -left-[10%] w-[640px] h-[640px] bg-sky-200/35 rounded-full blur-[150px] pointer-events-none" />

      {/* Top Minimal Header with Language Switcher */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center -space-x-1.5 rtl:space-x-reverse">
            <span className="w-3.5 h-3.5 rounded-full bg-blue-600 ring-2 ring-white" />
            <span className="w-3.5 h-3.5 rounded-full bg-sky-400 ring-2 ring-white" />
            <span className="w-3.5 h-3.5 rounded-full bg-indigo-500 ring-2 ring-white" />
          </div>
          <span className="text-sm font-extrabold tracking-tight text-slate-900">
            {t.brand}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-500">
            <span>Roth-Shapley KPE</span>
            <span>FEFO Blood Bank</span>
            <span>PostgreSQL 16</span>
          </div>

          {/* Language Switcher Pill */}
          <div className="glass-segmented inline-flex items-center gap-1" role="group" aria-label="Language">
            <Globe className="w-3.5 h-3.5 text-slate-400 mx-1.5" />
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1 text-xs font-bold transition-all whitespace-nowrap ${
                lang === 'en' ? 'glass-segmented-active' : 'text-slate-600 hover:text-slate-900 rounded-full'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('fa')}
              className={`px-3 py-1 text-xs font-bold transition-all whitespace-nowrap ${
                lang === 'fa' ? 'glass-segmented-active' : 'text-slate-600 hover:text-slate-900 rounded-full'
              }`}
            >
              فارسی
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Card */}
      <main className="max-w-6xl w-full mx-auto my-6 glass-card p-6 sm:p-10 lg:p-12 rounded-[2rem] relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Form Column */}
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-white shadow-glass-pill text-blue-600 text-xs font-bold">
              <Activity className="w-3.5 h-3.5" />
              <span>{t.login.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-[1.2] tracking-tight">
              {t.login.titleTop}
              <br />
              <span className="text-blue-600">{t.login.titleAccent}</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed max-w-md">
              {t.login.subtitle}
            </p>
          </div>

          {/* Segmented Mode Switch */}
          <div className="glass-segmented inline-flex items-center gap-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => { setMode('staff'); setError(null); }}
              className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                mode === 'staff' ? 'glass-segmented-active' : 'text-slate-600 hover:text-slate-900 rounded-full'
              }`}
            >
              {t.login.tabStaff}
            </button>
            <button
              type="button"
              onClick={() => { setMode('national'); setError(null); }}
              className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                mode === 'national' ? 'glass-segmented-active' : 'text-slate-600 hover:text-slate-900 rounded-full'
              }`}
            >
              {t.login.tabNational}
            </button>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50/90 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'staff' ? (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleStaffLogin();
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 ps-2">{t.login.username}</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={t.login.usernamePlaceholder}
                      className="w-full glass-input ps-11 pe-4 py-3 text-sm placeholder-slate-400 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 ps-2">{t.login.password}</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full glass-input ps-11 pe-4 py-3 text-sm placeholder-slate-400 font-medium"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 btn-glass-primary text-sm flex items-center justify-center gap-2"
                >
                  <span>{loading ? t.login.authenticating : t.login.signInAdmin}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              </form>

              <div className="pt-3 border-t border-slate-200/70">
                <button
                  type="button"
                  onClick={() => {
                    setUsername('admin');
                    setPassword('admin123');
                    handleStaffLogin('admin', 'admin123');
                  }}
                  className="w-full py-2.5 px-4 btn-glass-secondary text-xs flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>{t.login.quickAdmin}</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleNationalLogin();
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 ps-2">
                    {t.login.nationalId}
                  </label>
                  <div className="relative">
                    <BadgeCheck className="w-4 h-4 text-slate-400 absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      pattern="\d{10}"
                      maxLength={10}
                      value={nationalCode}
                      onChange={(e) => setNationalCode(e.target.value)}
                      placeholder={t.login.nationalPlaceholder}
                      className="w-full glass-input ps-11 pe-4 py-3 text-sm font-mono placeholder-slate-400 font-medium"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 btn-glass-primary text-sm flex items-center justify-center gap-2"
                >
                  <span>{loading ? t.login.lookingUp : t.login.viewStatus}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              </form>

              <div className="pt-3 border-t border-slate-200/70">
                <button
                  type="button"
                  onClick={() => {
                    setNationalCode('3000002001');
                    handleNationalLogin('3000002001');
                  }}
                  className="w-full py-2.5 px-4 btn-glass-secondary text-xs flex items-center justify-center gap-2"
                >
                  <BadgeCheck className="w-4 h-4 text-blue-600" />
                  <span>{t.login.quickNational}</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Visual Column: Anatomical 3D Kidney */}
        <div className="lg:col-span-6 relative hidden lg:flex items-center justify-center min-h-[460px] rounded-[1.75rem] bg-[#EFF2F7]/70 border border-white/90 overflow-hidden p-6">
          <div className="absolute w-[340px] h-[340px] rounded-full border border-blue-200/60 pointer-events-none" />
          <div className="absolute w-[420px] h-[420px] rounded-full border border-slate-200/70 pointer-events-none" />

          <img
            src="/biotech_hero.jpg"
            alt="Biotech Renal & Blood Diagnostics"
            className="w-full h-[460px] object-cover rounded-2xl relative z-10 transition-transform duration-700 hover:scale-105"
          />

          <div className="absolute top-6 start-6 glass-card px-3.5 py-2.5 rounded-2xl z-20 flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-blue-100" />
            <div>
              <span className="block text-[10px] font-bold text-slate-400 uppercase">{t.login.matchingEngine}</span>
              <span className="text-xs font-extrabold text-slate-900">Roth-Shapley CTE</span>
            </div>
          </div>

          <div className="absolute bottom-6 end-6 glass-card px-3.5 py-2.5 rounded-2xl z-20 flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
            <div>
              <span className="block text-[10px] font-bold text-slate-400 uppercase">{t.login.bloodReserve}</span>
              <span className="text-xs font-extrabold text-slate-900">FEFO Lock Active</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="max-w-6xl w-full mx-auto flex items-center justify-between text-[11px] text-slate-400 font-medium relative z-10">
        <span>{t.login.studentInfo}</span>
        <span>{t.login.university}</span>
      </footer>
    </div>
  );
};
