import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Mail, Lock, User, Compass, Code2, Sparkles } from 'lucide-react';

export const SignupPage: React.FC = () => {
  const { signup, setExperienceRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState<'form' | 'role'>('form');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signup(name, email, password);
      showToast('Account created! Choose your experience.', 'success');
      setStep('role');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to create account', 'error');
    } finally {
      setLoading(false);
    }
  };

  const chooseRole = async (role: 'explorer' | 'developer') => {
    await setExperienceRole(role);
    showToast(
      role === 'developer' ? 'Developer Portal enabled!' : 'Welcome to TIPDE APP HUB!',
      'success'
    );
    navigate(role === 'developer' ? '/developer' : '/explore');
  };

  if (step === 'role') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-xl card-surface rounded-3xl p-8 text-center">
          <h1 className="text-2xl font-bold">How will you use TIPDE APP HUB?</h1>
          <p className="text-sm text-slate-400 mt-2">
            You can switch between experiences anytime.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
            <button
              onClick={() => chooseRole('explorer')}
              className="p-6 rounded-2xl bg-[#0B1020] border border-white/10 hover:border-[#4DA6FF] text-left transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-[#4DA6FF]/15 flex items-center justify-center mb-4">
                <Compass className="w-6 h-6 text-[#4DA6FF]" />
              </div>
              <h3 className="font-bold text-lg group-hover:text-[#4DA6FF] transition-colors">
                Explore Apps
              </h3>
              <p className="text-sm text-slate-400 mt-1.5">
                Discover, review, and download approved apps for Android, Windows, and Linux.
              </p>
            </button>

            <button
              onClick={() => chooseRole('developer')}
              className="p-6 rounded-2xl bg-[#0B1020] border border-white/10 hover:border-[#B280FF] text-left transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-[#B280FF]/15 flex items-center justify-center mb-4">
                <Code2 className="w-6 h-6 text-[#B280FF]" />
              </div>
              <h3 className="font-bold text-lg group-hover:text-[#B280FF] transition-colors">
                I&apos;m a Developer
              </h3>
              <p className="text-sm text-slate-400 mt-1.5">
                Publish and manage your applications, upload builds, and track review status.
              </p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md card-surface rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#4DA6FF] to-[#B280FF] flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="text-sm text-slate-400 mt-1">Join TIPDE APP HUB</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm focus:outline-none focus:border-[#4DA6FF]"
              />
            </div>
          </div>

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
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm focus:outline-none focus:border-[#4DA6FF]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl font-semibold bg-gradient-to-r from-[#4DA6FF] to-[#B280FF] text-white hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-[#4DA6FF] font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};
