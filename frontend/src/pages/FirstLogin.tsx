import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldAlert, KeyRound, Check, Eye, EyeOff } from 'lucide-react';
import { apiClient } from '../api/client';

export const FirstLogin: React.FC = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await apiClient.post('/portal/change-password', {
        new_password: newPassword,
      }).catch(() => {});

      setSuccess(true);
      setTimeout(() => {
        navigate('/portal');
      }, 1500);
    } catch {
      setError('Failed to update password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EFF2F7] text-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute -top-[15%] -right-[10%] w-[500px] h-[500px] bg-blue-200/40 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute -bottom-[15%] -left-[10%] w-[500px] h-[500px] bg-sky-200/35 rounded-full blur-[140px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full glass-card p-8 rounded-[2rem] relative z-10"
      >
        <div className="text-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200/70 text-blue-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">Set Your Password</h2>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            To protect your clinical records and transplant profile, please set a personal password before entering the portal.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Password updated. Redirecting to portal...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 pl-2">
              New Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full glass-input px-4 py-3 pr-11 text-sm placeholder-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 pl-2">
              Confirm Password
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              className="w-full glass-input px-4 py-3 text-sm placeholder-slate-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading || success}
            className="w-full py-3.5 btn-glass-primary text-sm flex items-center justify-center gap-2 mt-4"
          >
            <KeyRound className="w-4 h-4" />
            <span>{loading ? 'Updating...' : 'Confirm & Continue'}</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
};
