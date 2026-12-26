import React, { useMemo, useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { AppCard } from '../components/AppCard';
import type { AppCategory, Platform } from '../types';
import { Search, SlidersHorizontal } from 'lucide-react';

const PLATFORMS: { id: Platform | 'all'; label: string }[] = [
  { id: 'all', label: 'All Platforms' },
  { id: 'android', label: 'Android' },
  { id: 'windows', label: 'Windows' },
  { id: 'linux', label: 'Linux' },
];

const CATEGORIES: (AppCategory | 'all')[] = [
  'all',
  'Games',
  'Productivity',
  'Developer Tools',
  'Education',
  'Utilities',
  'Media & Design',
];

export const ExplorePage: React.FC = () => {
  const { apps } = useAppData();
  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState<Platform | 'all'>('all');
  const [category, setCategory] = useState<AppCategory | 'all'>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'rating' | 'recent'>('popular');

  const approvedApps = useMemo(() => apps.filter((a) => a.status === 'approved'), [apps]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return approvedApps
      .filter((app) => {
        if (platform !== 'all' && !app.platforms.includes(platform)) return false;
        if (category !== 'all' && app.category !== category) return false;
        if (!q) return true;
        return (
          app.name.toLowerCase().includes(q) ||
          app.shortDescription.toLowerCase().includes(q) ||
          app.developerName.toLowerCase().includes(q) ||
          app.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'popular') return b.downloadCount - a.downloadCount;
        if (sortBy === 'rating') return b.averageRating - a.averageRating;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [approvedApps, query, platform, category, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Explore Applications</h1>
          <p className="text-sm text-slate-400 mt-1">
            Browse {approvedApps.length} verified apps for Android, Windows, and Linux
          </p>
        </div>

        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps, developers, categories..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl card-surface text-sm focus:outline-none focus:border-[#4DA6FF]"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-2">
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPlatform(p.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                platform === p.id
                  ? 'bg-[#4DA6FF] text-white'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as AppCategory | 'all')}
              className="bg-[#151C2E] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c === 'all' ? 'All Categories' : c}
                </option>
              ))}
            </select>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'popular' | 'rating' | 'recent')}
            className="bg-[#151C2E] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
          >
            <option value="popular">Most Downloaded</option>
            <option value="rating">Highest Rated</option>
            <option value="recent">Recently Published</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="card-surface rounded-2xl p-12 text-center">
          <p className="text-lg font-semibold">No applications found</p>
          <p className="text-sm text-slate-400 mt-1">
            Try adjusting your search query or platform filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((app) => (
            <AppCard key={app.id} app={app} />
          ))}
        </div>
      )}
    </div>
  );
};
