import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isFirebaseConfigured } from '../lib/firebase';
import { Mail, Lock, Sparkles } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, loginWithGoogle, resetPassword, loginDemoUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      showToast('Signed in successfully!', 'success');
      navigate('/explore');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to sign in', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    try {
      await loginWithGoogle();
      showToast('Signed in with Google!', 'success');
      navigate('/explore');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Google sign-in failed', 'error');
    }
  };

  const handleForgot = async () => {
    if (!email) {
      showToast('Enter your email address first', 'info');
      return;
    }
    try {
      await resetPassword(email);
      showToast('Password reset email sent!', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Could not send reset email', 'error');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md card-surface rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#4DA6FF] to-[#B280FF] flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-sm text-slate-400 mt-1">Sign in to TIPDE APP HUB</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm focus:outline-none focus:border-[#4DA6FF]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-slate-300">Password</label>
              <button
                type="button"
                onClick={handleForgot}
                className="text-xs text-[#4DA6FF] hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm focus:outline-none focus:border-[#4DA6FF]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl font-semibold bg-gradient-to-r from-[#4DA6FF] to-[#B280FF] text-white hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <button
          onClick={handleGoogle}
          className="mt-3 w-full py-2.5 rounded-xl font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-sm transition-colors"
        >
          Continue with Google
        </button>

        {!isFirebaseConfigured && (
          <div className="mt-6 pt-6 border-t border-white/10">
            <p className="text-xs text-slate-400 text-center mb-3">
              Demo Mode Quick Sign-In (Firebase not configured)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['explorer', 'developer', 'admin'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    loginDemoUser(r);
                    showToast(`Signed in as Demo ${r}`, 'success');
                    navigate(r === 'admin' ? '/admin' : r === 'developer' ? '/developer' : '/explore');
                  }}
                  className="py-2 px-2 rounded-lg text-xs font-medium capitalize bg-[#4DA6FF]/10 text-[#4DA6FF] hover:bg-[#4DA6FF]/20 border border-[#4DA6FF]/20 transition-colors"
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-sm text-slate-400">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="text-[#4DA6FF] font-medium hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};
