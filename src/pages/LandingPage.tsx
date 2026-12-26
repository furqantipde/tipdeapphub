import React from 'react';
import { Link } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { AppCard } from '../components/AppCard';
import { ArrowRight, ShieldCheck, Smartphone, Monitor, Terminal, Sparkles } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { apps } = useAppData();
  const { user } = useAuth();
  const featured = apps.filter((a) => a.status === 'approved' && a.featured).slice(0, 3);
  const isDev = user && (user.role === 'developer' || user.role === 'admin');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl card-surface p-8 sm:p-14 lg:p-20 text-center">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-gradient-to-r from-[#4DA6FF]/25 to-[#B280FF]/25 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#4DA6FF]/15 text-[#4DA6FF] border border-[#4DA6FF]/30 mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            One platform. Every platform. Endless possibilities.
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Discover & Publish{' '}
            <span className="bg-gradient-to-r from-[#4DA6FF] to-[#B280FF] bg-clip-text text-transparent">
              Multi-Platform
            </span>{' '}
            Applications
          </h1>
          <p className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed">
            TIPDE APP HUB connects independent developers with users across Android, Windows, and Linux. Every submission is reviewed by moderators and verified with SHA-256 checksums.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/explore"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold bg-gradient-to-r from-[#4DA6FF] to-[#B280FF] text-white hover:opacity-90 transition-opacity shadow-lg shadow-[#4DA6FF]/25"
            >
              Explore Apps
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={isDev ? '/developer' : user ? '/explore' : '/signup'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              {isDev ? 'Open Developer Portal' : 'Publish as a Developer'}
            </Link>
          </div>
        </div>
      </section>

      {/* Platform Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-12">
        {[
          {
            icon: <Smartphone className="w-6 h-6 text-[#4DA6FF]" />,
            title: 'Android',
            desc: 'Direct .apk & .aab distribution with versioned builds.',
          },
          {
            icon: <Monitor className="w-6 h-6 text-[#B280FF]" />,
            title: 'Windows',
            desc: 'Verified .exe, .msi, and portable .zip packages.',
          },
          {
            icon: <Terminal className="w-6 h-6 text-[#22C55E]" />,
            title: 'Linux',
            desc: 'Native .AppImage, .deb, .rpm, and .tar.gz releases.',
          },
          {
            icon: <ShieldCheck className="w-6 h-6 text-amber-400" />,
            title: 'Moderated',
            desc: 'Admin-reviewed listings with SHA-256 integrity checks.',
          },
        ].map((item) => (
          <div key={item.title} className="card-surface rounded-2xl p-6">
            <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center mb-4">
              {item.icon}
            </div>
            <h3 className="font-semibold text-base">{item.title}</h3>
            <p className="text-sm text-slate-400 mt-1.5">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* Featured Apps */}
      {featured.length > 0 && (
        <section className="mt-16">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">Featured Applications</h2>
              <p className="text-sm text-slate-400 mt-1">Hand-picked, approved releases across all platforms</p>
            </div>
            <Link
              to="/explore"
              className="text-sm font-medium text-[#4DA6FF] hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featured.map((app) => (
              <AppCard key={app.id} app={app} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
