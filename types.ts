
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  NEURAL_CHAT = 'NEURAL_CHAT',
  VIDEO_GEN = 'VIDEO_GEN',
  VIDEO_TRANSLATE = 'VIDEO_TRANSLATE',
  IMAGE_GEN = 'IMAGE_GEN',
  AVATAR_STUDIO = 'AVATAR_STUDIO',
  SETTINGS = 'SETTINGS'
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  isPremium: boolean;
}

export interface GenerationHistoryItem {
  id: string;
  type: 'video' | 'audio' | 'image' | 'live' | 'intelligence' | 'avatar' | 'chat' | 'vision' | 'script' | 'translate' | 'transform' | 'sound' | 'faceswap';
  prompt: string;
  url: string;
  timestamp: number;
  projectId?: string;
  metadata?: any;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  color: string;
}
