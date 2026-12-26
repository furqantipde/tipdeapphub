import React, { useState } from 'react';
import { useToast } from '../context/ToastContext';

export const PrivacyPolicyPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 py-12">
    <div className="card-surface rounded-3xl p-8 space-y-4">
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <p className="text-xs text-slate-400">Last updated: December 2026</p>
      <p className="text-sm text-slate-300 leading-relaxed">
        TIPDE APP HUB collects only the information necessary to authenticate accounts, process developer submissions, and provide download &amp; review features.
      </p>
      <p className="text-sm text-slate-300 leading-relaxed">
        We never sell your personal data. Uploaded executables are stored in isolated storage and verified via SHA-256 checksums before publication.
      </p>
      <h2 className="text-lg font-semibold pt-2">Cookies &amp; Advertising (Google AdSense)</h2>
      <p className="text-sm text-slate-300 leading-relaxed">
        Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to this website or other websites. Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their visit to TIPDE APP HUB and/or other sites on the Internet.
      </p>
      <p className="text-sm text-slate-300 leading-relaxed">
        Users may opt out of personalized advertising by visiting Google Ads Settings (https://adssettings.google.com).
      </p>
    </div>
  </div>
);

export const AboutPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 py-12">
    <div className="card-surface rounded-3xl p-8 space-y-4">
      <h1 className="text-3xl font-bold">About TIPDE APP HUB</h1>
      <p className="text-sm text-slate-300 leading-relaxed">
        TIPDE APP HUB is a multi-platform application marketplace built by TIPDE, connecting independent software developers with users across Android, Windows, and Linux.
      </p>
      <p className="text-sm text-slate-300 leading-relaxed">
        Every submitted application undergoes manual moderator review and SHA-256 checksum verification before appearing in our public catalog.
      </p>
    </div>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 py-12">
    <div className="card-surface rounded-3xl p-8 space-y-4">
      <h1 className="text-3xl font-bold">Terms of Service</h1>
      <p className="text-sm text-slate-300 leading-relaxed">
        By publishing on TIPDE APP HUB, developers confirm they own or have distribution rights to their software and that submissions do not contain malware or deceptive behavior.
      </p>
      <p className="text-sm text-slate-300 leading-relaxed">
        TIPDE reserves the right to reject, suspend, or remove any application that violates platform safety guidelines.
      </p>
    </div>
  </div>
);

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    showToast('Message sent to TIPDE support!', 'success');
    setMessage('');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="card-surface rounded-3xl p-8">
        <h1 className="text-3xl font-bold">Contact TIPDE</h1>
        <p className="text-sm text-slate-400 mt-1">
          Questions about app submissions, moderation, or security? Reach out below.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can we help?"
            className="w-full p-3.5 rounded-xl bg-[#0B1020] border border-white/10 text-sm focus:outline-none focus:border-[#4DA6FF]"
          />
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl font-semibold bg-gradient-to-r from-[#4DA6FF] to-[#B280FF] text-white text-sm"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
};
