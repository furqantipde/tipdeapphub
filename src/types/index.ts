export type UserRole = 'explorer' | 'developer' | 'admin';

export type Platform = 'android' | 'windows' | 'linux';

export type AppStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'suspended';

export type AppCategory =
  | 'Games'
  | 'Productivity'
  | 'Developer Tools'
  | 'Education'
  | 'Utilities'
  | 'Media & Design';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: string;
  onboarded?: boolean;
}

export interface PlatformBuild {
  platform: Platform;
  fileName: string;
  fileSize: string;
  fileType: string;
  version: string;
  sha256: string;
  downloadUrl: string;
  releaseNotes?: string;
}

export interface AppListing {
  id: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  iconUrl: string;
  coverUrl?: string;
  screenshots: string[];
  youtubeUrl?: string;
  category: AppCategory;
  developerId: string;
  developerName: string;
  websiteUrl?: string;
  supportEmail: string;
  platforms: Platform[];
  builds: PlatformBuild[];
  version: string;
  releaseDate: string;
  minRequirements: string;
  supportedOsVersions: string;
  license: string;
  isFree: boolean;
  price?: string;
  privacyPolicyUrl: string;
  repoUrl?: string;
  status: AppStatus;
  rejectionReason?: string;
  featured?: boolean;
  averageRating: number;
  reviewCount: number;
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  appId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
