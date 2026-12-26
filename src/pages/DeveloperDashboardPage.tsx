import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { Plus, Package, Clock, CheckCircle2, XCircle, Edit3, Download } from 'lucide-react';

export const DeveloperDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { apps } = useAppData();

  const myApps = apps.filter((a) => a.developerId === user?.uid || a.developerName === user?.name);

  const stats = {
    total: myApps.length,
    approved: myApps.filter((a) => a.status === 'approved').length,
    pending: myApps.filter((a) => a.status === 'pending').length,
    downloads: myApps.reduce((sum, a) => sum + a.downloadCount, 0),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Developer Portal</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your applications, upload builds, and track moderation status
          </p>
        </div>
        <Link
          to="/developer/create"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold bg-gradient-to-r from-[#4DA6FF] to-[#B280FF] text-white hover:opacity-90 transition-opacity shadow-lg shadow-[#4DA6FF]/20"
        >
          <Plus className="w-4 h-4" />
          Create Project
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Projects', value: stats.total, icon: <Package className="w-5 h-5 text-[#4DA6FF]" /> },
          { label: 'Approved', value: stats.approved, icon: <CheckCircle2 className="w-5 h-5 text-[#22C55E]" /> },
          { label: 'Pending Review', value: stats.pending, icon: <Clock className="w-5 h-5 text-amber-400" /> },
          { label: 'Total Downloads', value: stats.downloads.toLocaleString(), icon: <Download className="w-5 h-5 text-[#B280FF]" /> },
        ].map((s) => (
          <div key={s.label} className="card-surface rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">{s.label}</p>
              <p className="text-2xl font-bold mt-1">{s.value}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
              {s.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Projects Table */}
      <div className="card-surface rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <h2 className="font-bold text-base">My Projects</h2>
        </div>

        {myApps.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-base font-semibold">No projects submitted yet</p>
            <p className="text-sm text-slate-400 mt-1">
              Click &ldquo;Create Project&rdquo; to submit your first Android, Windows, or Linux app.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {myApps.map((app) => (
              <div
                key={app.id}
                className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={app.iconUrl}
                    alt={app.name}
                    className="w-12 h-12 rounded-xl object-cover bg-[#0B1020] border border-white/10 shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="font-semibold text-base">{app.name}</h3>
                      <span className="text-xs text-slate-400">v{app.version}</span>
                      {app.status === 'approved' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-[#22C55E]/15 text-[#22C55E]">
                          <CheckCircle2 className="w-3 h-3" /> Approved
                        </span>
                      )}
                      {app.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-500/15 text-amber-400">
                          <Clock className="w-3 h-3" /> Pending Review
                        </span>
                      )}
                      {app.status === 'rejected' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-[#EF4444]/15 text-[#EF4444]">
                          <XCircle className="w-3 h-3" /> Rejected
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Platforms: {app.platforms.join(', ')} • {app.downloadCount.toLocaleString()} downloads
                    </p>
                    {app.status === 'rejected' && app.rejectionReason && (
                      <p className="text-xs text-[#EF4444] mt-2 bg-[#EF4444]/10 px-3 py-1.5 rounded-lg border border-[#EF4444]/20">
                        Reason: {app.rejectionReason}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/developer/edit/${app.id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  {app.status === 'approved' && (
                    <Link
                      to={`/app/${app.id}`}
                      className="px-3.5 py-2 rounded-xl text-xs font-medium bg-[#4DA6FF]/15 text-[#4DA6FF] hover:bg-[#4DA6FF]/25 transition-colors"
                    >
                      View Listing
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
