import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldX, Home } from 'lucide-react';

export const Forbidden: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#EFF2F7] text-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full glass-card p-8 rounded-[2rem] text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto mb-4">
          <ShieldX className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Access Denied (403)</h1>
        <p className="text-xs text-slate-500 mb-6 leading-relaxed">
          Your current account role does not have permission to view this clinical module. Contact your system administrator if you need elevated access.
        </p>
        <button
          onClick={() => navigate('/')}
          className="w-full py-3 btn-glass-primary text-xs flex items-center justify-center gap-2"
        >
          <Home className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </button>
      </div>
    </div>
  );
};
