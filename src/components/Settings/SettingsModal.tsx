import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Settings,
  Volume2,
  Globe,
  Sliders,
  Shield,
  Trash2,
  Cpu,
  UserCheck,
  PhoneCall,
  MapPin,
  Mic,
  Coffee,
  Building,
  Headphones,
} from 'lucide-react';
import { AppSettings, LanguageMode, AIProvider, AmbianceMode } from '../../types';
import { DEVELOPER_INFO } from '../../data/initialData';

interface SettingsModalProps {
  isOpen: boolean;
  settings: AppSettings;
  onClose: () => void;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onClearData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onClose,
  onUpdateSettings,
  onClearData,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 md:p-5 border-b border-slate-800 bg-slate-950/80">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">App Settings</h3>
                  <p className="text-xs text-slate-400">
                    AI Saathi Preferences & Developer Info
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Settings Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6 text-sm text-slate-200">
              {/* 1. AI PROVIDER */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 font-medium text-slate-100">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  <span>AI Engine Provider</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ provider: 'gemini' })}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      settings.provider === 'gemini'
                        ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-300 ring-1 ring-emerald-500/30'
                        : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <div className="font-semibold text-white text-xs sm:text-sm">
                      Google Gemini 3.6
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Recommended • Fast voice & Multilingual
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ provider: 'openai' })}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      settings.provider === 'openai'
                        ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-300 ring-1 ring-emerald-500/30'
                        : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <div className="font-semibold text-white text-xs sm:text-sm">
                      OpenAI (GPT-4o)
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Custom OpenAI API Key option
                    </p>
                  </button>
                </div>

                {settings.provider === 'openai' && (
                  <div className="mt-2 p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Optional Custom OpenAI API Key (stored locally):
                    </label>
                    <input
                      type="password"
                      value={settings.openAiApiKey || ''}
                      onChange={(e) =>
                        onUpdateSettings({ openAiApiKey: e.target.value })
                      }
                      placeholder="sk-..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                )}
              </div>

              {/* 2. VOICE & SPEECH */}
              <div className="space-y-4 pt-3 border-t border-slate-800">
                <div className="flex items-center gap-2 font-medium text-slate-100">
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                  <span>Voice & Speech Audio</span>
                </div>

                {/* Voice Toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-slate-200">AI Voice Output</div>
                    <div className="text-xs text-slate-400">
                      Enable natural female voice narration for answers
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.voiceEnabled}
                    onChange={(e) =>
                      onUpdateSettings({ voiceEnabled: e.target.checked })
                    }
                    className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
                  />
                </div>

                {/* Volume Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Voice Volume</span>
                    <span>{Math.round(settings.voiceVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={settings.voiceVolume}
                    onChange={(e) =>
                      onUpdateSettings({
                        voiceVolume: parseFloat(e.target.value),
                      })
                    }
                    className="w-full accent-emerald-500"
                  />
                </div>

                {/* Speed Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Voice Speed</span>
                    <span>{settings.voiceSpeed}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.75"
                    step="0.1"
                    value={settings.voiceSpeed}
                    onChange={(e) =>
                      onUpdateSettings({
                        voiceSpeed: parseFloat(e.target.value),
                      })
                    }
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>

              {/* 3. BACKGROUND AMBIANCE */}
              <div className="space-y-3 pt-3 border-t border-slate-800">
                <div className="flex items-center gap-2 font-medium text-slate-100">
                  <Headphones className="w-4 h-4 text-amber-400" />
                  <span>Background Ambiance Audio</span>
                </div>
                <p className="text-xs text-slate-400">
                  Play realistic soft background sounds during your call for extra realism
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'none', label: 'None', desc: 'Silent background', icon: Headphones },
                    { id: 'coffee-shop', label: 'Coffee Shop', desc: 'Warm ambient hum', icon: Coffee },
                    { id: 'quiet-office', label: 'Quiet Office', desc: 'Subtle room tone', icon: Building },
                  ].map((item) => {
                    const IconComp = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({ ambiance: item.id as AmbianceMode })
                        }
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          settings.ambiance === item.id
                            ? 'bg-amber-950/50 border-amber-500/80 text-amber-300 ring-1 ring-amber-500/30'
                            : 'bg-slate-800/40 border-slate-700/60 text-slate-400 hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-semibold text-xs text-white">
                          <IconComp className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                          {item.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. LANGUAGE MODE */}
              <div className="space-y-3 pt-3 border-t border-slate-800">
                <div className="flex items-center gap-2 font-medium text-slate-100">
                  <Globe className="w-4 h-4 text-purple-400" />
                  <span>Spoken Language Preference</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { id: 'auto', label: 'Auto Detect (Recommended)' },
                    { id: 'ur', label: 'Urdu (اردو)' },
                    { id: 'roman-urdu', label: 'Roman Urdu' },
                    { id: 'en', label: 'English' },
                  ].map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ language: lang.id as LanguageMode })
                      }
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        settings.language === lang.id
                          ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300 font-semibold'
                          : 'bg-slate-800/40 border-slate-700/60 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. HANDS-FREE & SUBTITLES TOGGLES */}
              <div className="space-y-3 pt-3 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-slate-200">
                      Hands-Free Mode
                    </div>
                    <div className="text-xs text-slate-400">
                      Automatically start listening after AI finishes speaking
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.handsFreeMode}
                    onChange={(e) =>
                      onUpdateSettings({ handsFreeMode: e.target.checked })
                    }
                    className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-slate-200">
                      Show Text Subtitles
                    </div>
                    <div className="text-xs text-slate-400">
                      Display text response box over video call view
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.showTextResponses}
                    onChange={(e) =>
                      onUpdateSettings({
                        showTextResponses: e.target.checked,
                      })
                    }
                    className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* 5. DEVELOPER INFO SECTION */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-white text-sm">
                  <UserCheck className="w-4 h-4 text-emerald-400" />
                  <span>Developer Information</span>
                </div>

                <div className="space-y-1 text-xs text-slate-300 pl-6">
                  <p>
                    <strong className="text-slate-100">App Developed by:</strong>{' '}
                    {DEVELOPER_INFO.name}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-slate-400" />
                    <strong className="text-slate-100">Contact:</strong>{' '}
                    {DEVELOPER_INFO.contact}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <strong className="text-slate-100">Location:</strong>{' '}
                    {DEVELOPER_INFO.country}
                  </p>
                </div>
              </div>

              {/* 6. PRIVACY & DATA RESET */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-3">
                <div className="flex items-center gap-2 font-medium text-slate-200 text-xs">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>Privacy Notice</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Microphone is used strictly for live voice interaction. Your camera is never accessed or recorded. No conversation history is shared with third parties.
                </p>

                <button
                  type="button"
                  onClick={onClearData}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800/60 text-xs font-medium transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear Conversation Data
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors shadow-lg shadow-emerald-600/20"
              >
                Save & Close
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
