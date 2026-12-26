import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { useToast } from '../context/ToastContext';
import { ArrowLeft, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';

export const AdminReviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { apps, approveApp, rejectApp } = useAppData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const app = apps.find((a) => a.id === id);
  const [reason, setReason] = useState('');

  if (!app) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Submission not found</h1>
        <Link to="/admin" className="text-[#4DA6FF] hover:underline mt-4 inline-block">
          Back to Admin
        </Link>
      </div>
    );
  }

  const handleApprove = () => {
    approveApp(app.id);
    showToast(`${app.name} approved and published to Explore!`, 'success');
    navigate('/admin');
  };

  const handleReject = () => {
    if (!reason.trim()) {
      showToast('Please provide a rejection reason for the developer.', 'error');
      return;
    }
    rejectApp(app.id, reason.trim());
    showToast(`${app.name} rejected. Developer notified.`, 'info');
    navigate('/admin');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/admin"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Admin Dashboard
      </Link>

      <div className="card-surface rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-4 pb-6 border-b border-white/10">
          <img
            src={app.iconUrl}
            alt={app.name}
            className="w-16 h-16 rounded-2xl object-cover bg-[#0B1020] border border-white/10"
          />
          <div>
            <h1 className="text-2xl font-bold">{app.name}</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Submitted by <span className="text-[#4DA6FF]">{app.developerName}</span> • v{app.version} • {app.category}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-300">Description</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{app.fullDescription}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-xl bg-[#0B1020] border border-white/10">
            <p className="text-xs text-slate-400">Support Email</p>
            <p className="mt-1">{app.supportEmail}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#0B1020] border border-white/10">
            <p className="text-xs text-slate-400">License & Pricing</p>
            <p className="mt-1">{app.license} • {app.isFree ? 'Free' : 'Paid'}</p>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-300 mb-3">Uploaded Builds & Checksums</h2>
          <div className="space-y-2.5">
            {app.builds.map((b) => (
              <div
                key={b.fileName}
                className="p-4 rounded-xl bg-[#0B1020] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-semibold capitalize">
                    {b.platform} — {b.fileName}
                  </p>
                  <p className="text-xs text-slate-400 font-mono mt-1 break-all">SHA-256: {b.sha256}</p>
                </div>
                <span className="text-xs text-slate-400 shrink-0">{b.fileSize}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 space-y-4">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#4DA6FF]" />
            Moderation Decision
          </h2>

          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="If rejecting, provide a clear reason for the developer..."
            className="w-full p-3 rounded-xl bg-[#0B1020] border border-white/10 text-sm focus:outline-none focus:border-[#4DA6FF]"
          />

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleApprove}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl font-semibold bg-[#22C55E] text-white hover:opacity-90 transition-opacity"
            >
              <CheckCircle2 className="w-4 h-4" />
              Approve & Publish
            </button>
            <button
              onClick={handleReject}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl font-semibold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 hover:bg-[#EF4444]/25 transition-colors"
            >
              <XCircle className="w-4 h-4" />
              Reject Submission
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
