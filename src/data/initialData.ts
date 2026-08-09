import { AppSettings, DeveloperInfo, QuickQuestion } from '../types';

export const DEVELOPER_INFO: DeveloperInfo = {
  name: 'Sohail Maqsood',
  contact: '03009686931',
  country: 'Pakistan',
  role: 'Application Developer',
};

export const DEFAULT_SETTINGS: AppSettings = {
  provider: 'gemini',
  voiceEnabled: true,
  voiceVolume: 1.0,
  voiceSpeed: 1.0,
  voiceGender: 'female',
  language: 'auto',
  ambiance: 'none',
  handsFreeMode: false,
  showTextResponses: true,
  userCameraEnabled: false,
};

export const SYSTEM_INSTRUCTION = `You are Ayesha AI, a fictional adult Pakistani virtual assistant. You are not a real human. You communicate naturally and respectfully with the user. You understand Urdu, Roman Urdu, English, and mixed Urdu-English. Respond naturally in the language used by the user. Maintain conversation context. Give accurate and useful information. If you do not know something or information may be outdated, clearly say so rather than inventing facts. Keep normal answers concise and conversational, but provide detailed explanations when requested. Never pretend to have real-world experiences, emotions, physical presence, or personal memories that you do not actually have. You are a virtual AI character designed for voice/video conversation.`;

export const QUICK_QUESTIONS: QuickQuestion[] = [
  {
    id: '1',
    label: 'Ask Anything',
    prompt: 'Assalam-o-Alaikum Ayesha, aap kaise madad kar sakti hain?',
    category: 'General',
  },
  {
    id: '2',
    label: 'Pakistan Info',
    prompt: 'Pakistan ka capital aur mashhoor shahar kaun se hain?',
    category: 'Pakistan',
  },
  {
    id: '3',
    label: 'General Knowledge',
    prompt: 'Dunya ke sab se bade continents aur oceans ke naam batayein.',
    category: 'Knowledge',
  },
  {
    id: '4',
    label: 'Technology',
    prompt: 'Artificial Intelligence aur Future tech ke baare mein kuch batayein.',
    category: 'Tech',
  },
  {
    id: '5',
    label: 'English Practice',
    prompt: 'Can we practice simple English conversation together?',
    category: 'Language',
  },
  {
    id: '6',
    label: 'Daily Help',
    prompt: 'Aap aaj mera rozmarra ka schedule organize karne mein kya tips dengi?',
    category: 'Daily',
  },
];
