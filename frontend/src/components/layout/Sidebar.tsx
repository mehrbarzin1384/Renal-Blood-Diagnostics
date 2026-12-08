import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  LayoutDashboard,
  GitBranch,
  Droplet,
  Users,
  HeartHandshake,
  ArrowRightLeft,
  Syringe,
  CheckCircle2,
  BarChart3,
  ShieldAlert,
  UserCheck,
  BookOpen,
  X,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const { user } = useAuth();
  const { isRtl, t } = useLanguage();
  const isRestrictedPortal = user?.role === 'patient' || user?.role === 'coordinator';
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  const navItems = isRestrictedPortal
    ? [
        { to: '/portal', label: t.nav.myStatus, icon: UserCheck, badge: 'Live' },
      ]
    : [
        { to: '/', label: t.nav.dashboard, icon: LayoutDashboard },
        { to: '/patients', label: t.nav.patients, icon: Users },
        { to: '/donors', label: t.nav.donors, icon: HeartHandshake },
        { to: '/pairs', label: t.nav.pairs, icon: ArrowRightLeft },
        { to: '/cycles', label: t.nav.cycles, icon: GitBranch, badge: 'CTE' },
        { to: '/inventory', label: t.nav.inventory, icon: Droplet },
        { to: '/transfusions', label: t.nav.transfusions, icon: Syringe },
        { to: '/allocations', label: t.nav.allocations, icon: CheckCircle2 },
        { to: '/reports', label: t.nav.reports, icon: BarChart3 },
        { to: '/admin', label: t.nav.admin, icon: ShieldAlert },
        { to: '/guide', label: t.nav.guide, icon: BookOpen, badge: 'Help' },
      ];

  const drawerPos = isRtl
    ? `right-0 ${isOpen ? 'translate-x-0 me-3 md:me-0' : 'translate-x-[110%] md:translate-x-0'}`
    : `left-0 ${isOpen ? 'translate-x-0 ms-3 md:ms-0' : '-translate-x-[110%] md:translate-x-0'}`;

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      <aside
        className={`fixed md:sticky top-20 h-[calc(100vh-5.75rem)] w-60 glass-card mt-3 p-4 flex flex-col z-40 transition-transform duration-300 ease-out ${drawerPos}`}
      >
        <div className="flex md:hidden items-center justify-between pb-3 mb-3 border-b border-slate-200/70">
          <span className="text-xs font-bold text-slate-900">{t.nav.navigation}</span>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-3 py-1.5 text-[10px] font-bold text-blue-600 uppercase tracking-widest">
          {isRestrictedPortal ? t.nav.personalPortal : t.nav.workspace}
        </div>

        <nav className="space-y-1 flex-1 overflow-y-auto pe-1 mt-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 rounded-full text-xs font-semibold transition-all group ${
                    isActive
                      ? 'glass-segmented-active text-white'
                      : 'text-slate-600 hover:text-blue-600 hover:bg-white/70'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`p-1.5 rounded-full transition-colors ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100/90 text-slate-500 group-hover:text-blue-600 group-hover:bg-blue-50'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="truncate">{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      {item.badge && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold whitespace-nowrap ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-blue-50 text-blue-700 border border-blue-100'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {!isActive && (
                        <Chevron className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400" />
                      )}
                    </div>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-auto pt-3 border-t border-slate-200/70">
          <div className="p-3 rounded-2xl bg-white/60 border border-white text-[11px] text-slate-600 leading-relaxed">
            <span className="block font-bold text-slate-900">Mehrbarzin Rostami</span>
            <span className="text-[10px] text-slate-500 font-mono">ID: 402405013</span>
          </div>
        </div>
      </aside>
    </>
  );
};
