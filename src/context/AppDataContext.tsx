import React, { createContext, useContext, useState, useEffect } from 'react';
import type { AppListing, Review, Platform } from '../types';
import { SEED_APPS, SEED_REVIEWS } from '../data/seedApps';

interface AppDataContextValue {
  apps: AppListing[];
  reviews: Review[];
  submitApp: (app: Omit<AppListing, 'id' | 'status' | 'averageRating' | 'reviewCount' | 'downloadCount' | 'createdAt' | 'updatedAt'>) => AppListing;
  updateApp: (id: string, updates: Partial<AppListing>) => void;
  approveApp: (id: string) => void;
  rejectApp: (id: string, reason: string) => void;
  suspendApp: (id: string) => void;
  deleteApp: (id: string) => void;
  recordDownload: (appId: string, platform: Platform) => void;
  addReview: (appId: string, userId: string, userName: string, rating: number, comment: string) => void;
  deleteReview: (reviewId: string) => void;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

const APPS_KEY = 'tipde_apps_v1';
const REVIEWS_KEY = 'tipde_reviews_v1';

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [apps, setApps] = useState<AppListing[]>(() => {
    const saved = localStorage.getItem(APPS_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return SEED_APPS;
      }
    }
    return SEED_APPS;
  });

  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem(REVIEWS_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return SEED_REVIEWS;
      }
    }
    return SEED_REVIEWS;
  });

  useEffect(() => {
    localStorage.setItem(APPS_KEY, JSON.stringify(apps));
  }, [apps]);

  useEffect(() => {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
  }, [reviews]);

  const submitApp: AppDataContextValue['submitApp'] = (appInput) => {
    const now = new Date().toISOString();
    const newApp: AppListing = {
      ...appInput,
      id: `${appInput.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
      status: 'pending',
      averageRating: 0,
      reviewCount: 0,
      downloadCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    setApps((prev) => [newApp, ...prev]);
    return newApp;
  };

  const updateApp = (id: string, updates: Partial<AppListing>) => {
    setApps((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, ...updates, updatedAt: new Date().toISOString() }
          : a
      )
    );
  };

  const approveApp = (id: string) => {
    updateApp(id, { status: 'approved', rejectionReason: undefined });
  };

  const rejectApp = (id: string, reason: string) => {
    updateApp(id, { status: 'rejected', rejectionReason: reason });
  };

  const suspendApp = (id: string) => {
    updateApp(id, { status: 'suspended' });
  };

  const deleteApp = (id: string) => {
    setApps((prev) => prev.filter((a) => a.id !== id));
    setReviews((prev) => prev.filter((r) => r.appId !== id));
  };

  const recordDownload = (appId: string, _platform: Platform) => {
    setApps((prev) =>
      prev.map((a) =>
        a.id === appId ? { ...a, downloadCount: a.downloadCount + 1 } : a
      )
    );
  };

  const addReview = (appId: string, userId: string, userName: string, rating: number, comment: string) => {
    const existing = reviews.find((r) => r.appId === appId && r.userId === userId);
    let nextReviews: Review[];
    if (existing) {
      nextReviews = reviews.map((r) =>
        r.id === existing.id ? { ...r, rating, comment, createdAt: new Date().toISOString() } : r
      );
    } else {
      const newRev: Review = {
        id: `rev-${Date.now()}`,
        appId,
        userId,
        userName,
        rating,
        comment,
        createdAt: new Date().toISOString(),
      };
      nextReviews = [newRev, ...reviews];
    }
    setReviews(nextReviews);

    const appReviews = nextReviews.filter((r) => r.appId === appId);
    const avg =
      appReviews.length > 0
        ? Number((appReviews.reduce((acc, r) => acc + r.rating, 0) / appReviews.length).toFixed(1))
        : 0;
    updateApp(appId, { averageRating: avg, reviewCount: appReviews.length });
  };

  const deleteReview = (reviewId: string) => {
    const target = reviews.find((r) => r.id === reviewId);
    const nextReviews = reviews.filter((r) => r.id !== reviewId);
    setReviews(nextReviews);

    if (target) {
      const appReviews = nextReviews.filter((r) => r.appId === target.appId);
      const avg =
        appReviews.length > 0
          ? Number((appReviews.reduce((acc, r) => acc + r.rating, 0) / appReviews.length).toFixed(1))
          : 0;
      updateApp(target.appId, { averageRating: avg, reviewCount: appReviews.length });
    }
  };

  return (
    <AppDataContext.Provider
      value={{
        apps,
        reviews,
        submitApp,
        updateApp,
        approveApp,
        rejectApp,
        suspendApp,
        deleteApp,
        recordDownload,
        addReview,
        deleteReview,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};

export const useAppData = () => {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
};
