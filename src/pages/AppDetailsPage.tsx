import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { PlatformBuild } from '../types';
import {
  Star,
  Download,
  ShieldCheck,
  ArrowLeft,
  Copy,
  Check,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';

export const AppDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { apps, reviews, recordDownload, addReview, deleteApp } = useAppData();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin' || sessionStorage.getItem('tipde_admin_unlocked') === 'true';

  const app = apps.find((a) => a.id === id);
  const appReviews = reviews.filter((r) => r.appId === id);

  const [copiedSha, setCopiedSha] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  if (!app) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Application not found</h1>
        <Link to="/explore" className="text-[#4DA6FF] hover:underline mt-4 inline-block">
          Back to Explore
        </Link>
      </div>
    );
  }

  const handleDownload = (build: PlatformBuild) => {
    if (app.status !== 'approved') {
      showToast('Only approved applications can be downloaded.', 'error');
      return;
    }
    recordDownload(app.id, build.platform);
    showToast(`Starting download: ${build.fileName} (${build.fileSize})`, 'success');
  };

  const copySha = (sha: string) => {
    navigator.clipboard.writeText(sha);
    setCopiedSha(sha);
    showToast('SHA-256 checksum copied', 'info');
    setTimeout(() => setCopiedSha(null), 2000);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to leave a review.', 'info');
      return;
    }
    if (!comment.trim()) return;
    addReview(app.id, user.uid, user.name, rating, comment.trim());
    setComment('');
    showToast('Review published!', 'success');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/explore"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Explore
      </Link>

      {/* Header Card */}
      <div className="card-surface rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <img
            src={app.iconUrl}
            alt={app.name}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover bg-[#0B1020] border border-white/10 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold">{app.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#B280FF]/15 text-[#B280FF]">
                {app.category}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#22C55E]/15 text-[#22C55E]">
                v{app.version}
              </span>
            </div>
            <p className="text-sm text-[#4DA6FF] font-medium mt-1">{app.developerName}</p>
            <p className="text-slate-300 mt-3 leading-relaxed">{app.shortDescription}</p>

            <div className="flex flex-wrap items-center gap-6 mt-5 text-sm text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-amber-400 font-semibold">
                <Star className="w-4 h-4 fill-amber-400" />
                {app.averageRating > 0 ? app.averageRating.toFixed(1) : 'No ratings'} ({app.reviewCount})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Download className="w-4 h-4" />
                {app.downloadCount.toLocaleString()} downloads
              </span>
              <span>License: {app.license}</span>
              <span>{app.isFree ? 'Free' : app.price || 'Paid'}</span>
              {isAdmin && (
                <button
                  onClick={() => {
                    const reason = window.prompt(`Reason for deleting "${app.name}" from Explore:`);
                    if (reason === null) return;
                    deleteApp(app.id);
                    showToast(`Deleted ${app.name}${reason ? ` (${reason})` : ''}`, 'info');
                    navigate('/explore');
                  }}
                  className="ml-auto px-3 py-1 rounded-lg text-xs font-semibold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 hover:bg-[#EF4444]/25"
                >
                  Delete App
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-8">
          <section className="card-surface rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-3">About this application</h2>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {app.fullDescription}
            </p>
          </section>

          {app.screenshots.length > 0 && (
            <section className="card-surface rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-4">Screenshots</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {app.screenshots.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`${app.name} screenshot ${idx + 1}`}
                    className="rounded-xl w-full h-48 object-cover border border-white/10"
                  />
                ))}
              </div>
            </section>
          )}

          {/* Reviews */}
          <section className="card-surface rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-4">Ratings & Reviews</h2>

            <form onSubmit={handleReviewSubmit} className="mb-6 pb-6 border-b border-white/10 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-slate-400">Your rating:</span>
                <input
                  type="range"
                  min={0.1}
                  max={5.0}
                  step={0.1}
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-36 accent-amber-400"
                />
                <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  {rating.toFixed(1)}
                </span>
              </div>
              {!user && (
                <p className="text-xs text-amber-400">
                  You need to{' '}
                  <Link to="/signup" className="underline font-semibold">
                    create an account
                  </Link>{' '}
                  or{' '}
                  <Link to="/login" className="underline font-semibold">
                    sign in
                  </Link>{' '}
                  first to rate and review.
                </p>
              )}
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={user ? 'Share your experience with this app...' : 'Sign in to write a review'}
                disabled={!user}
                className="w-full p-3 rounded-xl bg-[#0B1020] border border-white/10 text-sm focus:outline-none focus:border-[#4DA6FF] disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!user || !comment.trim()}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#4DA6FF] text-white hover:opacity-90 disabled:opacity-50"
              >
                Submit Review
              </button>
            </form>

            <div className="space-y-4">
              {appReviews.length === 0 ? (
                <p className="text-sm text-slate-400">No reviews yet. Be the first to review!</p>
              ) : (
                appReviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl bg-[#0B1020] border border-white/5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">{rev.userName}</span>
                      <div className="flex items-center gap-1 text-amber-400 text-xs">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        {rev.rating}
                      </div>
                    </div>
                    <p className="text-sm text-slate-300 mt-2">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Download & Specs Sidebar */}
        <div className="space-y-6">
          <section className="card-surface rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Download className="w-5 h-5 text-[#4DA6FF]" />
              Downloads
            </h2>
            <div className="space-y-3">
              {app.builds.map((build) => (
                <div
                  key={`${build.platform}-${build.fileName}`}
                  className="p-4 rounded-xl bg-[#0B1020] border border-white/10 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold capitalize">{build.platform}</span>
                    <span className="text-xs text-slate-400">
                      {build.fileType} • {build.fileSize}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDownload(build)}
                    className="w-full py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-[#4DA6FF] to-[#B280FF] text-white hover:opacity-90 transition-opacity"
                  >
                    Download for {build.platform}
                  </button>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-slate-500 truncate font-mono">
                      SHA-256: {build.sha256.slice(0, 18)}...
                    </span>
                    <button
                      onClick={() => copySha(build.sha256)}
                      className="text-slate-400 hover:text-white shrink-0"
                      title="Copy full SHA-256"
                    >
                      {copiedSha === build.sha256 ? (
                        <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-300 leading-relaxed">
                TIPDE reviews submissions, but cannot guarantee every third-party app is risk-free. Always verify SHA-256 checksums.
              </p>
            </div>
          </section>

          <section className="card-surface rounded-2xl p-6 space-y-3 text-sm">
            <h2 className="text-base font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
              Technical Details
            </h2>
            <div>
              <p className="text-xs text-slate-400">Supported OS</p>
              <p className="text-slate-200 mt-0.5">{app.supportedOsVersions}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Minimum Requirements</p>
              <p className="text-slate-200 mt-0.5">{app.minRequirements}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Release Date</p>
              <p className="text-slate-200 mt-0.5">{app.releaseDate}</p>
            </div>
            {app.privacyPolicyUrl && (
              <a
                href={app.privacyPolicyUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-[#4DA6FF] hover:underline pt-1"
              >
                Privacy Policy <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
