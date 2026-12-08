import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

export const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#EFF2F7] text-slate-900 flex flex-col relative overflow-x-hidden selection:bg-blue-100 selection:text-blue-900">
      {/* Subtle Clinical Ambient Glows */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-[12%] -right-[8%] w-[560px] h-[560px] bg-blue-200/35 rounded-full blur-[130px]" />
        <div className="absolute top-[28%] -left-[10%] w-[600px] h-[600px] bg-sky-200/30 rounded-full blur-[150px]" />
        <div className="absolute -bottom-[10%] right-[25%] w-[480px] h-[480px] bg-indigo-100/40 rounded-full blur-[140px]" />
      </div>

      {/* Top Floating Navigation */}
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      {/* Main Workspace */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto px-3 sm:px-5 lg:px-6 pb-8 gap-4 lg:gap-6">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="flex-1 min-w-0 pt-3">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
