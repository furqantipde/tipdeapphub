import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import {
  Compass,
  Code2,
  ShieldCheck,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Camera,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout, updateProfileDetails } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftAvatar, setDraftAvatar] = useState('');
  const [draftRole, setDraftRole] = useState<'explorer' | 'developer'>('explorer');

  const openProfileModal = () => {
    if (!user) return;
    setDraftName(user.name);
    setDraftAvatar(user.avatarUrl || '');
    setDraftRole(user.role === 'developer' ? 'developer' : 'explorer');
    setProfileOpen(true);
  };

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    navigate('/');
    setMobileOpen(false);
  };

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    await updateProfileDetails({
      name: draftName,
      avatarUrl: draftAvatar || undefined,
      role: draftRole,
    });
    showToast('Profile saved!', 'success');
    setProfileOpen(false);
  };

  const navLinkClass = (path: string) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      location.pathname.startsWith(path)
        ? 'bg-[#4DA6FF]/15 text-[#4DA6FF]'
        : 'text-slate-300 hover:text-white hover:bg-white/5'
    }`;

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0B1020]/80 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <img
            src="/logo.png"
            alt="TIPDE App Hub"
            className="w-9 h-9 rounded-xl object-cover bg-white p-0.5 shadow-lg shadow-[#4DA6FF]/20"
          />
          <div className="flex flex-col">
            <span className="font-bold text-base tracking-tight leading-none">TIPDE</span>
            <span className="text-[10px] font-semibold tracking-widest text-[#4DA6FF] uppercase">
              App Hub
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <Link to="/explore" className={navLinkClass('/explore')}>
            <Compass className="w-4 h-4" />
            Explore
          </Link>
          {user && (user.role === 'developer' || user.role === 'admin') && (
            <Link to="/developer" className={navLinkClass('/developer')}>
              <Code2 className="w-4 h-4" />
              Developer Portal
            </Link>
          )}
          {user && user.role === 'admin' && (
            <Link to="/admin" className={navLinkClass('/admin')}>
              <ShieldCheck className="w-4 h-4" />
              Admin
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <button
                onClick={openProfileModal}
                className="flex items-center gap-2.5 px-2 py-1 rounded-xl hover:bg-white/5 transition-colors"
                title="Edit profile & avatar"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover border border-[#4DA6FF]/50"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4DA6FF] to-[#B280FF] flex items-center justify-center text-xs font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="text-left">
                  <p className="text-xs font-semibold leading-none">{user.name}</p>
                  <p className="text-[11px] text-[#4DA6FF] capitalize mt-0.5">{user.role}</p>
                </div>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-[#4DA6FF] to-[#B280FF] text-white hover:opacity-90 transition-opacity shadow-lg shadow-[#4DA6FF]/20"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0B1020] px-4 py-4 space-y-2">
          <Link to="/explore" onClick={() => setMobileOpen(false)} className={navLinkClass('/explore')}>
            <Compass className="w-4 h-4" />
            Explore
          </Link>
          {user && (user.role === 'developer' || user.role === 'admin') && (
            <Link to="/developer" onClick={() => setMobileOpen(false)} className={navLinkClass('/developer')}>
              <Code2 className="w-4 h-4" />
              Developer Portal
            </Link>
          )}
          {user && user.role === 'admin' && (
            <Link to="/admin" onClick={() => setMobileOpen(false)} className={navLinkClass('/admin')}>
              <ShieldCheck className="w-4 h-4" />
              Admin
            </Link>
          )}
          <div className="pt-2 border-t border-white/10 flex items-center justify-between">
            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
            {user ? (
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-[#EF4444]"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#4DA6FF] text-white"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Profile & Avatar Modal rendered in document.body to avoid header backdrop-blur clipping */}
      {profileOpen &&
        user &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
            <div className="w-full max-w-md card-surface rounded-3xl p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Profile Settings</h2>
                <button
                  onClick={() => setProfileOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-4">
                {draftAvatar ? (
                  <img
                    src={draftAvatar}
                    alt={draftName || user.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-[#4DA6FF]"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#4DA6FF] to-[#B280FF] flex items-center justify-center text-xl font-bold text-white">
                    {(draftName || user.name).charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="font-semibold">{draftName || user.name}</p>
                  <p className="text-xs text-slate-400">{user.email}</p>
                  <span className="inline-block mt-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#4DA6FF]/15 text-[#4DA6FF] capitalize">
                    {user.role === 'admin' ? 'admin' : draftRole}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0B1020] border border-white/10 text-sm focus:outline-none focus:border-[#4DA6FF]"
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-medium text-slate-300">
                  Profile Picture
                </label>
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10">
                  <Camera className="w-4 h-4 text-[#4DA6FF]" />
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarFile}
                  />
                </label>
                <input
                  type="url"
                  value={draftAvatar.startsWith('data:') ? '' : draftAvatar}
                  onChange={(e) => setDraftAvatar(e.target.value)}
                  placeholder="Or paste image URL..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0B1020] border border-white/10 text-xs focus:outline-none focus:border-[#4DA6FF]"
                />
              </div>

              {user.role !== 'admin' && (
                <div className="pt-2 border-t border-white/10">
                  <p className="text-xs text-slate-400 mb-2">Experience</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDraftRole('explorer')}
                      className={`py-2 rounded-xl text-xs font-medium border ${
                        draftRole === 'explorer'
                          ? 'bg-[#4DA6FF]/20 border-[#4DA6FF] text-[#4DA6FF]'
                          : 'bg-white/5 border-white/10 text-slate-300'
                      }`}
                    >
                      Explore Apps
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraftRole('developer')}
                      className={`py-2 rounded-xl text-xs font-medium border ${
                        draftRole === 'developer'
                          ? 'bg-[#B280FF]/20 border-[#B280FF] text-[#B280FF]'
                          : 'bg-white/5 border-white/10 text-slate-300'
                      }`}
                    >
                      Developer
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleSaveProfile}
                className="w-full py-2.5 rounded-xl font-semibold bg-gradient-to-r from-[#4DA6FF] to-[#B280FF] text-white text-sm hover:opacity-90 transition-opacity"
              >
                Save Changes
              </button>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
};
