import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../i18n/LanguageContext';
import { Link } from 'react-router-dom';
import { LogOut, Menu, BookOpen } from 'lucide-react';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const isRestrictedPortal = user?.role === 'patient' || user?.role === 'coordinator';

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-5 lg:px-6 pt-3 pb-2">
      <div className="max-w-[1440px] mx-auto glass-card rounded-full px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand & Mobile Menu */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-full btn-glass-secondary"
            aria-label="Toggle Menu"
          >
            <Menu className="w-4 h-4" />
          </button>

          <Link to={isRestrictedPortal ? '/portal' : '/'} className="flex items-center gap-3">
            <div className="flex items-center -space-x-1.5 rtl:space-x-reverse">
              <span className="w-3.5 h-3.5 rounded-full bg-blue-600 ring-2 ring-white" />
              <span className="w-3.5 h-3.5 rounded-full bg-sky-400 ring-2 ring-white" />
              <span className="w-3.5 h-3.5 rounded-full bg-indigo-500 ring-2 ring-white" />
            </div>
            <div>
              <span className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight block">
                {t.brand}
              </span>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                {isRestrictedPortal ? t.brandSubPortal : t.brandSubStaff}
              </p>
            </div>
          </Link>
        </div>

        {/* Center Nav Links */}
        {!isRestrictedPortal && (
          <nav className="hidden xl:flex items-center gap-6 text-xs font-semibold text-slate-500">
            <Link to="/" className="hover:text-blue-600 transition-colors whitespace-nowrap">{t.nav.overview}</Link>
            <Link to="/patients" className="hover:text-blue-600 transition-colors whitespace-nowrap">{t.nav.patients}</Link>
            <Link to="/cycles" className="hover:text-blue-600 transition-colors whitespace-nowrap">{t.nav.cycles}</Link>
            <Link to="/inventory" className="hover:text-blue-600 transition-colors whitespace-nowrap">{t.nav.inventory}</Link>
            <Link to="/guide" className="hover:text-blue-600 transition-colors inline-flex items-center gap-1 text-blue-600 whitespace-nowrap">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t.nav.guide}</span>
            </Link>
          </nav>
        )}

        {/* Right: Language Toggle, User Capsule, Sign Out */}
        <div className="flex items-center gap-2">
          <div className="glass-segmented hidden sm:inline-flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 text-[11px] font-bold transition-all whitespace-nowrap ${
                lang === 'en' ? 'glass-segmented-active' : 'text-slate-600 hover:text-slate-900 rounded-full'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('fa')}
              className={`px-2.5 py-1 text-[11px] font-bold transition-all whitespace-nowrap ${
                lang === 'fa' ? 'glass-segmented-active' : 'text-slate-600 hover:text-slate-900 rounded-full'
              }`}
            >
              فا
            </button>
          </div>

          {user && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full btn-glass-secondary">
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-600 to-sky-400 text-white flex items-center justify-center text-[11px] font-bold">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="leading-tight pe-1">
                <span className="block text-xs font-bold text-slate-800">{user.username}</span>
                <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-semibold">
                  {user.role}
                </span>
              </div>
            </div>
          )}

          <button
            onClick={logout}
            className="btn-glass-primary px-4 py-2 text-xs flex items-center gap-1.5 whitespace-nowrap"
            title={t.signOut}
          >
            <span>{t.signOut}</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
