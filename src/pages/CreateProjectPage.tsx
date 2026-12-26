import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { useToast } from '../context/ToastContext';
import type { AppCategory, Platform, PlatformBuild } from '../types';
import { Upload, CheckCircle2, ArrowLeft, Shield } from 'lucide-react';

const ALLOWED_EXTENSIONS: Record<Platform, string[]> = {
  android: ['.apk', '.aab'],
  windows: ['.exe', '.msi', '.zip'],
  linux: ['.AppImage', '.deb', '.rpm', '.tar.gz'],
};

async function computeSha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const CreateProjectPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { apps, submitApp, updateApp } = useAppData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const existing = id ? apps.find((a) => a.id === id) : undefined;

  const [step, setStep] = useState(1);
  const [name, setName] = useState(existing?.name || '');
  const [shortDescription, setShortDescription] = useState(existing?.shortDescription || '');
  const [fullDescription, setFullDescription] = useState(existing?.fullDescription || '');
  const [category, setCategory] = useState<AppCategory>(existing?.category || 'Productivity');
  const [developerName, setDeveloperName] = useState(existing?.developerName || user?.name || '');
  const [supportEmail, setSupportEmail] = useState(existing?.supportEmail || user?.email || '');
  const [websiteUrl, setWebsiteUrl] = useState(existing?.websiteUrl || '');

  const [platforms, setPlatforms] = useState<Platform[]>(existing?.platforms || ['android']);
  const [builds, setBuilds] = useState<PlatformBuild[]>(existing?.builds || []);
  const [version, setVersion] = useState(existing?.version || '1.0.0');

  const [iconUrl, setIconUrl] = useState(
    existing?.iconUrl || 'https://api.dicebear.com/9.x/shapes/svg?seed=NewApp&backgroundColor=0b1020'
  );
  const [youtubeUrl] = useState(existing?.youtubeUrl || '');

  const [minRequirements, setMinRequirements] = useState(existing?.minRequirements || '2 GB RAM, 100 MB storage');
  const [supportedOsVersions, setSupportedOsVersions] = useState(
    existing?.supportedOsVersions || 'Android 10+, Windows 10/11, Ubuntu 22.04+'
  );
  const [license, setLicense] = useState(existing?.license || 'MIT');
  const [isFree, setIsFree] = useState(existing?.isFree ?? true);
  const [privacyPolicyUrl, setPrivacyPolicyUrl] = useState(
    existing?.privacyPolicyUrl || 'https://example.com/privacy'
  );

  const [declared, setDeclared] = useState(false);

  const togglePlatform = (p: Platform) => {
    setPlatforms((prev) =>
      prev.includes(p) ? (prev.length > 1 ? prev.filter((x) => x !== p) : prev) : [...prev, p]
    );
  };

  const handleFileUpload = async (platform: Platform, file: File | undefined) => {
    if (!file) return;
    const allowed = ALLOWED_EXTENSIONS[platform];
    const isValid = allowed.some((ext) => file.name.toLowerCase().endsWith(ext.toLowerCase()));
    if (!isValid) {
      showToast(`Invalid file type for ${platform}. Allowed: ${allowed.join(', ')}`, 'error');
      return;
    }
    const sha256 = await computeSha256(file);
    const sizeMb = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
    const ext = allowed.find((e) => file.name.toLowerCase().endsWith(e.toLowerCase())) || '';

    const newBuild: PlatformBuild = {
      platform,
      fileName: file.name,
      fileSize: sizeMb,
      fileType: ext,
      version,
      sha256,
      downloadUrl: `#local-${file.name}`,
    };

    setBuilds((prev) => [...prev.filter((b) => b.platform !== platform), newBuild]);
    showToast(`Validated ${file.name} (SHA-256 computed)`, 'success');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!declared) {
      showToast('Please confirm the developer declaration before submitting.', 'error');
      return;
    }

    const finalBuilds =
      builds.length > 0
        ? builds
        : platforms.map((p) => ({
            platform: p,
            fileName: `${name.toLowerCase().replace(/\s+/g, '-')}-${version}${ALLOWED_EXTENSIONS[p][0]}`,
            fileSize: '24.5 MB',
            fileType: ALLOWED_EXTENSIONS[p][0],
            version,
            sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
            downloadUrl: '#demo-build',
          }));

    if (existing) {
      updateApp(existing.id, {
        name,
        shortDescription,
        fullDescription,
        category,
        developerName,
        supportEmail,
        websiteUrl,
        platforms,
        builds: finalBuilds,
        version,
        iconUrl,
        youtubeUrl,
        minRequirements,
        supportedOsVersions,
        license,
        isFree,
        privacyPolicyUrl,
        status: 'pending',
        rejectionReason: undefined,
      });
      showToast('Project updated and resubmitted for review!', 'success');
    } else {
      submitApp({
        name,
        shortDescription,
        fullDescription,
        iconUrl,
        screenshots: [],
        youtubeUrl,
        category,
        developerId: user?.uid || 'dev-1',
        developerName,
        websiteUrl,
        supportEmail,
        platforms,
        builds: finalBuilds,
        version,
        releaseDate: new Date().toISOString().split('T')[0],
        minRequirements,
        supportedOsVersions,
        license,
        isFree,
        privacyPolicyUrl,
      });
      showToast('Application submitted for admin review!', 'success');
    }
    navigate('/developer');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        onClick={() => navigate('/developer')}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Developer Portal
      </button>

      <div className="card-surface rounded-3xl p-6 sm:p-8">
        <h1 className="text-2xl font-bold">{existing ? 'Edit Project' : 'Submit New Application'}</h1>
        <p className="text-sm text-slate-400 mt-1">
          Step {step} of 3 • All submissions are reviewed by TIPDE moderators before publishing
        </p>

        {/* Stepper */}
        <div className="grid grid-cols-3 gap-2 my-6">
          {[1, 2, 3].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className={`h-2 rounded-full transition-colors ${
                s <= step ? 'bg-gradient-to-r from-[#4DA6FF] to-[#B280FF]' : 'bg-white/10'
              }`}
            />
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {step === 1 && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Application Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. NovaCode Studio"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm focus:outline-none focus:border-[#4DA6FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Short Description *</label>
                <input
                  required
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="One-line summary for marketplace cards"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm focus:outline-none focus:border-[#4DA6FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Description *</label>
                <textarea
                  required
                  rows={4}
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                  placeholder="Detailed features, changelog, and usage..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm focus:outline-none focus:border-[#4DA6FF]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as AppCategory)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm"
                  >
                    {['Games', 'Productivity', 'Developer Tools', 'Education', 'Utilities', 'Media & Design'].map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Developer / Studio Name *</label>
                  <input
                    required
                    value={developerName}
                    onChange={(e) => setDeveloperName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Support Email *</label>
                  <input
                    type="email"
                    required
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Official Website (optional)</label>
                  <input
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-2.5 rounded-xl font-semibold bg-[#4DA6FF] text-white text-sm"
                >
                  Next: Platforms & Files
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Select Supported Platforms
                </label>
                <div className="flex flex-wrap gap-3">
                  {(['android', 'windows', 'linux'] as Platform[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => togglePlatform(p)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium capitalize border transition-colors ${
                        platforms.includes(p)
                          ? 'bg-[#4DA6FF]/20 border-[#4DA6FF] text-[#4DA6FF]'
                          : 'bg-[#0B1020] border-white/10 text-slate-400'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Version Number *</label>
                <input
                  required
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="1.0.0"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm"
                />
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-medium text-slate-300">
                  Upload Installation Files (SHA-256 computed automatically)
                </label>
                {platforms.map((p) => {
                  const uploaded = builds.find((b) => b.platform === p);
                  return (
                    <div
                      key={p}
                      className="p-4 rounded-xl bg-[#0B1020] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold capitalize">{p} Build</p>
                        <p className="text-xs text-slate-400">
                          Allowed: {ALLOWED_EXTENSIONS[p].join(', ')}
                        </p>
                        {uploaded && (
                          <p className="text-xs text-[#22C55E] mt-1 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {uploaded.fileName} ({uploaded.fileSize})
                          </p>
                        )}
                      </div>
                      <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10">
                        <Upload className="w-3.5 h-3.5" />
                        Choose File
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => handleFileUpload(p, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-xl font-medium bg-white/5 text-sm"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-2.5 rounded-xl font-semibold bg-[#4DA6FF] text-white text-sm"
                >
                  Next: Details & Submit
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Icon URL</label>
                  <input
                    value={iconUrl}
                    onChange={(e) => setIconUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">License</label>
                  <input
                    value={license}
                    onChange={(e) => setLicense(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Minimum Requirements</label>
                  <input
                    value={minRequirements}
                    onChange={(e) => setMinRequirements(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Supported OS Versions</label>
                  <input
                    value={supportedOsVersions}
                    onChange={(e) => setSupportedOsVersions(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Privacy Policy URL</label>
                  <input
                    value={privacyPolicyUrl}
                    onChange={(e) => setPrivacyPolicyUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Pricing</label>
                  <select
                    value={isFree ? 'free' : 'paid'}
                    onChange={(e) => setIsFree(e.target.value === 'free')}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm"
                  >
                    <option value="free">Free</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
              </div>

              <label className="flex items-start gap-3 p-4 rounded-xl bg-[#0B1020] border border-white/10 cursor-pointer">
                <input
                  type="checkbox"
                  checked={declared}
                  onChange={(e) => setDeclared(e.target.checked)}
                  className="mt-1 accent-[#4DA6FF]"
                />
                <span className="text-xs text-slate-300 leading-relaxed">
                  <strong className="text-white inline-flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-[#4DA6FF]" /> Developer Declaration:
                  </strong>{' '}
                  I confirm that I own this application or have permission to distribute it, it does not contain malicious software, all information is accurate, and I agree to TIPDE&apos;s publishing terms.
                </span>
              </label>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-xl font-medium bg-white/5 text-sm"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl font-semibold bg-gradient-to-r from-[#4DA6FF] to-[#B280FF] text-white text-sm shadow-lg shadow-[#4DA6FF]/20"
                >
                  Submit for Review
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
