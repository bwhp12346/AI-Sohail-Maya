export type AIProvider = 'gemini' | 'openai';

export type LanguageMode = 'auto' | 'ur' | 'roman-urdu' | 'en';

export type AmbianceMode = 'none' | 'coffee-shop' | 'quiet-office';

export type AvatarState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  languageDetected?: string;
  audioUrl?: string;
}

export interface AppSettings {
  provider: AIProvider;
  openAiApiKey?: string;
  geminiApiKey?: string;
  voiceEnabled: boolean;
  voiceVolume: number; // 0 to 1
  voiceSpeed: number; // 0.5 to 2
  voiceGender: 'female' | 'system';
  language: LanguageMode;
  ambiance: AmbianceMode;
  handsFreeMode: boolean;
  showTextResponses: boolean;
  userCameraEnabled: boolean;
}

export interface DeveloperInfo {
  name: string;
  contact: string;
  country: string;
  role: string;
}

export interface QuickQuestion {
  id: string;
  label: string;
  prompt: string;
  category: string;
}
