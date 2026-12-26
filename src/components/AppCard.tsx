import React from 'react';
import { Link } from 'react-router-dom';
import type { AppListing, Platform } from '../types';
import { Star, Download, Smartphone, Monitor, Terminal } from 'lucide-react';

const platformMeta: Record<Platform, { label: string; icon: React.ReactNode }> = {
  android: { label: 'Android', icon: <Smartphone className="w-3 h-3" /> },
  windows: { label: 'Windows', icon: <Monitor className="w-3 h-3" /> },
  linux: { label: 'Linux', icon: <Terminal className="w-3 h-3" /> },
};

export const AppCard: React.FC<{ app: AppListing }> = ({ app }) => {
  return (
    <Link
      to={`/app/${app.id}`}
      className="group card-surface rounded-2xl p-5 flex flex-col justify-between hover:border-[#4DA6FF]/40 hover:-translate-y-0.5 transition-all duration-200"
    >
      <div>
        <div className="flex items-start gap-4">
          <img
            src={app.iconUrl}
            alt={app.name}
            className="w-14 h-14 rounded-2xl object-cover bg-[#0B1020] border border-white/10 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-base truncate group-hover:text-[#4DA6FF] transition-colors">
              {app.name}
            </h3>
            <p className="text-xs text-slate-400 truncate mt-0.5">{app.developerName}</p>
            <span className="inline-block mt-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#B280FF]/15 text-[#B280FF]">
              {app.category}
            </span>
          </div>
        </div>

        <p className="text-sm text-slate-300 mt-4 line-clamp-2 leading-relaxed">
          {app.shortDescription}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {app.platforms.map((p) => (
            <span
              key={p}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/5 text-slate-300"
            >
              {platformMeta[p].icon}
              {platformMeta[p].label}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400 shrink-0">
          <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            {app.averageRating > 0 ? app.averageRating.toFixed(1) : 'New'}
          </span>
          <span className="inline-flex items-center gap-1">
            <Download className="w-3.5 h-3.5" />
            {app.downloadCount.toLocaleString()}
          </span>
        </div>
      </div>
    </Link>
  );
};
