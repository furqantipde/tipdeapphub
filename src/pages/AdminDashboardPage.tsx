import React from 'react';
import { Link } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { LOGIN_HISTORY_KEY, type LoginHistoryEntry } from '../context/AuthContext';
import { ShieldCheck, Clock, CheckCircle2, XCircle, Download, Eye, Users } from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { apps, deleteApp } = useAppData();

  const pendingApps = apps.filter((a) => a.status === 'pending');
  const approvedCount = apps.filter((a) => a.status === 'approved').length;
  const rejectedCount = apps.filter((a) => a.status === 'rejected').length;
  const totalDownloads = apps.reduce((sum, a) => sum + a.downloadCount, 0);

  const loginHistory: LoginHistoryEntry[] = (() => {
    try {
      const raw = localStorage.getItem(LOGIN_HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  })();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-[#4DA6FF]/15 flex items-center justify-center">
          <ShieldCheck className="w-6 h-6 text-[#4DA6FF]" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Admin Moderation</h1>
          <p className="text-sm text-slate-400">Review pending submissions and monitor marketplace health</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Pending Review', value: pendingApps.length, icon: <Clock className="w-5 h-5 text-amber-400" /> },
          { label: 'Approved Apps', value: approvedCount, icon: <CheckCircle2 className="w-5 h-5 text-[#22C55E]" /> },
          { label: 'Rejected Apps', value: rejectedCount, icon: <XCircle className="w-5 h-5 text-[#EF4444]" /> },
          { label: 'Total Downloads', value: totalDownloads.toLocaleString(), icon: <Download className="w-5 h-5 text-[#B280FF]" /> },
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

      {/* Pending Submissions Table */}
      <div className="card-surface rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10">
          <h2 className="font-bold text-base">Pending Submissions ({pendingApps.length})</h2>
        </div>

        {pendingApps.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-base font-semibold">All caught up!</p>
            <p className="text-sm text-slate-400 mt-1">There are no pending applications to review.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-6 py-3.5">Application</th>
                  <th className="px-6 py-3.5">Developer</th>
                  <th className="px-6 py-3.5">Platforms</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {pendingApps.map((app) => (
                  <tr key={app.id} className="hover:bg-white/[0.02]">
                    <td className="px-6 py-4 font-medium flex items-center gap-3">
                      <img src={app.iconUrl} alt={app.name} className="w-9 h-9 rounded-lg object-cover" />
                      <div>
                        <p>{app.name}</p>
                        <p className="text-xs text-slate-400">v{app.version}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{app.developerName}</td>
                    <td className="px-6 py-4 capitalize text-slate-300">{app.platforms.join(', ')}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/15 text-amber-400">
                        Pending
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/admin/review/${app.id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#4DA6FF] text-white hover:opacity-90"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* All Applications */}
      <div className="card-surface rounded-2xl overflow-hidden mt-8">
        <div className="px-6 py-4 border-b border-white/10">
          <h2 className="font-bold text-base">All Applications ({apps.length})</h2>
        </div>
        <div className="divide-y divide-white/5">
          {apps.map((app) => (
            <div key={app.id} className="px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <img src={app.iconUrl} alt={app.name} className="w-9 h-9 rounded-lg object-cover shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{app.name}</p>
                  <p className="text-xs text-slate-400 capitalize">{app.status} • {app.developerName}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  const reason = window.prompt(`Reason for deleting "${app.name}":`);
                  if (reason === null) return;
                  deleteApp(app.id);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 hover:bg-[#EF4444]/25 shrink-0"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* User Login History */}
      <div className="card-surface rounded-2xl overflow-hidden mt-8">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#4DA6FF]" />
            <h2 className="font-bold text-base">User Login History ({loginHistory.length})</h2>
          </div>
          {loginHistory.length > 0 && (
            <button
              onClick={() => {
                localStorage.removeItem(LOGIN_HISTORY_KEY);
                window.location.reload();
              }}
              className="text-xs text-slate-400 hover:text-white"
            >
              Clear History
            </button>
          )}
        </div>

        {loginHistory.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No login history recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-6 py-3">User</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loginHistory.map((entry, idx) => (
                  <tr key={`${entry.uid}-${idx}`} className="hover:bg-white/[0.02]">
                    <td className="px-6 py-3.5 font-medium">{entry.name}</td>
                    <td className="px-6 py-3.5 text-slate-300">{entry.email}</td>
                    <td className="px-6 py-3.5 capitalize text-[#4DA6FF]">{entry.role}</td>
                    <td className="px-6 py-3.5 text-xs text-slate-400">
                      {new Date(entry.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
