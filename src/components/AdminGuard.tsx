import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ShieldCheck, Lock } from 'lucide-react';

export const AdminGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem('tipde_admin_unlocked') === 'true'
  );

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#4DA6FF] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'admin' || unlocked) {
    return <>{children}</>;
  }

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'furqan1234') {
      sessionStorage.setItem('tipde_admin_unlocked', 'true');
      setUnlocked(true);
      showToast('Admin access granted!', 'success');
    } else {
      showToast('Incorrect admin password', 'error');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md card-surface rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#4DA6FF]/15 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-6 h-6 text-[#4DA6FF]" />
          </div>
          <h1 className="text-2xl font-bold">Admin Verification</h1>
          <p className="text-sm text-slate-400 mt-1">
            Signed in as {user.email}. Enter the admin password to continue.
          </p>
        </div>

        <form onSubmit={handleUnlock} className="space-y-4">
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm focus:outline-none focus:border-[#4DA6FF]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl font-semibold bg-gradient-to-r from-[#4DA6FF] to-[#B280FF] text-white hover:opacity-90 transition-opacity"
          >
            Unlock Admin Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};
