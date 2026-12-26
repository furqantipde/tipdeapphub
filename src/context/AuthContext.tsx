import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import type { UserProfile, UserRole } from '../types';

export interface LoginHistoryEntry {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  timestamp: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  setExperienceRole: (role: 'explorer' | 'developer') => Promise<void>;
  updateAvatar: (avatarUrl: string) => Promise<void>;
  updateProfileDetails: (updates: { name: string; avatarUrl?: string; role?: 'explorer' | 'developer' }) => Promise<void>;
  loginDemoUser: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEMO_USER_KEY = 'tipde_demo_user';
export const LOGIN_HISTORY_KEY = 'tipde_login_history';

function recordLoginHistory(profile: UserProfile) {
  try {
    const raw = localStorage.getItem(LOGIN_HISTORY_KEY);
    const list: LoginHistoryEntry[] = raw ? JSON.parse(raw) : [];
    const entry: LoginHistoryEntry = {
      uid: profile.uid,
      name: profile.name,
      email: profile.email,
      role: profile.role,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem(LOGIN_HISTORY_KEY, JSON.stringify([entry, ...list].slice(0, 50)));
  } catch {
    // ignore storage errors
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      const saved = localStorage.getItem(DEMO_USER_KEY);
      if (saved) {
        try {
          setUser(JSON.parse(saved));
        } catch {
          localStorage.removeItem(DEMO_USER_KEY);
        }
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      const localAvatar = localStorage.getItem(`tipde_avatar_${fbUser.uid}`) || undefined;
      const localRole = localStorage.getItem(`tipde_role_${fbUser.uid}`) as UserRole | null;
      const fallbackProfile: UserProfile = {
        uid: fbUser.uid,
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
        email: fbUser.email || '',
        role: localRole === 'developer' || localRole === 'admin' ? localRole : 'explorer',
        avatarUrl: localAvatar || fbUser.photoURL || undefined,
        createdAt: new Date().toISOString(),
        onboarded: localStorage.getItem(`tipde_onboarded_${fbUser.uid}`) === 'true',
      };

      // Set user immediately so UI/profile logo appears without waiting for Firestore
      setUser(fallbackProfile);
      setLoading(false);

      if (db) {
        const userRef = doc(db, 'users', fbUser.uid);
        getDoc(userRef)
          .then((snap) => {
            if (snap.exists()) {
              const data = snap.data() as UserProfile;
              const savedAvatar = localStorage.getItem(`tipde_avatar_${fbUser.uid}`);
              setUser({
                ...data,
                avatarUrl: savedAvatar || data.avatarUrl || fbUser.photoURL || undefined,
              });
            } else {
              setDoc(userRef, fallbackProfile).catch(() => {});
            }
          })
          .catch(() => {});
      }
    });

    return () => unsubscribe();
  }, []);

  const persistDemo = (profile: UserProfile | null) => {
    setUser(profile);
    if (profile) {
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(profile));
    } else {
      localStorage.removeItem(DEMO_USER_KEY);
    }
  };

  const login = async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      const role: UserRole = email.toLowerCase().includes('admin') ? 'admin' : 'explorer';
      persistDemo({
        uid: `demo-${Date.now()}`,
        name: email.split('@')[0],
        email,
        role,
        createdAt: new Date().toISOString(),
        onboarded: true,
      });
      return;
    }
    const cred = await signInWithEmailAndPassword(auth, email, password);
    recordLoginHistory({
      uid: cred.user.uid,
      name: cred.user.displayName || email.split('@')[0],
      email: cred.user.email || email,
      role: (localStorage.getItem(`tipde_role_${cred.user.uid}`) as UserRole) || 'explorer',
      createdAt: new Date().toISOString(),
    });
  };

  const signup = async (name: string, email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      persistDemo({
        uid: `demo-${Date.now()}`,
        name,
        email,
        role: 'explorer',
        createdAt: new Date().toISOString(),
        onboarded: false,
      });
      return;
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    recordLoginHistory({
      uid: cred.user.uid,
      name,
      email,
      role: 'explorer',
      createdAt: new Date().toISOString(),
    });
    if (db) {
      const newProfile: UserProfile = {
        uid: cred.user.uid,
        name,
        email,
        role: 'explorer',
        createdAt: new Date().toISOString(),
        onboarded: false,
      };
      await setDoc(doc(db, 'users', cred.user.uid), newProfile);
      setUser(newProfile);
    }
  };

  const loginWithGoogle = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      persistDemo({
        uid: 'demo-google-user',
        name: 'Alex Rivera',
        email: 'alex.rivera@example.com',
        role: 'explorer',
        createdAt: new Date().toISOString(),
        onboarded: false,
      });
      return;
    }
    const cred = await signInWithPopup(auth, googleProvider);
    recordLoginHistory({
      uid: cred.user.uid,
      name: cred.user.displayName || 'Google User',
      email: cred.user.email || '',
      role: (localStorage.getItem(`tipde_role_${cred.user.uid}`) as UserRole) || 'explorer',
      createdAt: new Date().toISOString(),
    });
  };

  const logout = async () => {
    if (!isFirebaseConfigured || !auth) {
      persistDemo(null);
      return;
    }
    await signOut(auth);
    setUser(null);
  };

  const resetPassword = async (email: string) => {
    if (!isFirebaseConfigured || !auth) {
      return;
    }
    await sendPasswordResetEmail(auth, email);
  };

  const setExperienceRole = async (role: 'explorer' | 'developer') => {
    if (!user) return;
    // Security: Never allow client-side elevation to admin
    const safeRole: UserRole = user.role === 'admin' ? 'admin' : role;
    const updated: UserProfile = { ...user, role: safeRole, onboarded: true };

    if (!isFirebaseConfigured || !db) {
      persistDemo(updated);
      return;
    }

    localStorage.setItem(`tipde_role_${user.uid}`, safeRole);
    localStorage.setItem(`tipde_onboarded_${user.uid}`, 'true');
    setUser(updated);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        role: safeRole,
        onboarded: true,
      });
    } catch {
      // Fallback already saved in state & localStorage
    }
  };

  const updateAvatar = async (avatarUrl: string) => {
    if (!user) return;
    const updated: UserProfile = { ...user, avatarUrl };
    localStorage.setItem(`tipde_avatar_${user.uid}`, avatarUrl);

    if (!isFirebaseConfigured || !db) {
      persistDemo(updated);
      return;
    }

    setUser(updated);
    try {
      await updateDoc(doc(db, 'users', user.uid), { avatarUrl });
    } catch {
      // Fallback already saved in state & localStorage
    }
  };

  const updateProfileDetails = async (updates: {
    name: string;
    avatarUrl?: string;
    role?: 'explorer' | 'developer';
  }) => {
    if (!user) return;
    const safeRole: UserRole = user.role === 'admin' ? 'admin' : updates.role || user.role;
    const updated: UserProfile = {
      ...user,
      name: updates.name.trim() || user.name,
      avatarUrl: updates.avatarUrl ?? user.avatarUrl,
      role: safeRole,
      onboarded: true,
    };
    if (updated.avatarUrl) {
      localStorage.setItem(`tipde_avatar_${user.uid}`, updated.avatarUrl);
    }
    localStorage.setItem(`tipde_role_${user.uid}`, safeRole);
    localStorage.setItem(`tipde_onboarded_${user.uid}`, 'true');

    if (!isFirebaseConfigured || !db) {
      persistDemo(updated);
      return;
    }

    setUser(updated);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        name: updated.name,
        avatarUrl: updated.avatarUrl || '',
        role: safeRole,
        onboarded: true,
      });
    } catch {
      // Fallback already saved in state & localStorage
    }
  };

  const loginDemoUser = (role: UserRole) => {
    const names: Record<UserRole, string> = {
      explorer: 'Sam Explorer',
      developer: 'NovaLabs Dev',
      admin: 'TIPDE Moderator',
    };
    persistDemo({
      uid: role === 'developer' ? 'dev-1' : `demo-${role}`,
      name: names[role],
      email: `${role}@tipde.app`,
      role,
      createdAt: new Date().toISOString(),
      onboarded: true,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        loginWithGoogle,
        logout,
        resetPassword,
        setExperienceRole,
        updateAvatar,
        updateProfileDetails,
        loginDemoUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
