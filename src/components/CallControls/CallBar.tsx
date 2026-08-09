import React from 'react';
import { motion } from 'motion/react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  MessageSquare,
  Settings,
  PhoneOff,
  Sparkles,
  Zap,
} from 'lucide-react';
import { AvatarState } from '../../types';

interface CallBarProps {
  avatarState: AvatarState;
  isListening: boolean;
  isMuted: boolean;
  handsFreeMode: boolean;
  unreadCount?: number;
  onMicClick: () => void;
  onToggleMute: () => void;
  onToggleChat: () => void;
  onOpenQuickQuestions: () => void;
  onOpenSettings: () => void;
  onEndCall: () => void;
}

export const CallBar: React.FC<CallBarProps> = ({
  avatarState,
  isListening,
  isMuted,
  handsFreeMode,
  unreadCount = 0,
  onMicClick,
  onToggleMute,
  onToggleChat,
  onOpenQuickQuestions,
  onOpenSettings,
  onEndCall,
}) => {
  // Mic status text & style logic
  const getMicButtonContent = () => {
    if (avatarState === 'speaking') {
      return {
        label: 'Ayesha Speaking (Tap to Interrupt)',
        bg: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-cyan-500/25',
        icon: Mic,
      };
    }
    if (avatarState === 'thinking') {
      return {
        label: 'Thinking...',
        bg: 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/25 animate-pulse',
        icon: Sparkles,
      };
    }
    if (isListening || avatarState === 'listening') {
      return {
        label: 'Listening... (Tap to Send)',
        bg: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/30 animate-pulse',
        icon: Mic,
      };
    }
    return {
      label: handsFreeMode ? 'Hands-Free Ready (Tap to Speak)' : 'Tap to Speak',
      bg: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30',
      icon: Mic,
    };
  };

  const micInfo = getMicButtonContent();
  const IconComponent = micInfo.icon;

  return (
    <div className="w-full flex flex-col items-center gap-3 my-2">
      {/* Primary Voice Action Bar */}
      <div className="w-full max-w-xl backdrop-blur-xl bg-slate-900/90 border border-slate-800 p-2.5 md:p-3 rounded-2xl shadow-2xl flex items-center justify-between gap-2 md:gap-4">
        {/* Quick Questions Quick Trigger */}
        <button
          onClick={onOpenQuickQuestions}
          className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs md:text-sm font-medium transition-all border border-slate-700/60 active:scale-95"
          title="Quick Questions"
        >
          <Zap className="w-4 h-4 text-amber-400" />
          <span className="hidden sm:inline">Topics</span>
        </button>

        {/* MAIN MICROPHONE BUTTON */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onMicClick}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm md:text-base shadow-lg transition-all duration-200 ${micInfo.bg}`}
        >
          <IconComponent className="w-5 h-5 shrink-0" />
          <span className="truncate">{micInfo.label}</span>
        </motion.button>

        {/* Audio Speaker Mute Toggle */}
        <button
          onClick={onToggleMute}
          className={`p-3 rounded-xl border transition-all active:scale-95 ${
            isMuted
              ? 'bg-rose-950/80 text-rose-400 border-rose-800/80'
              : 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border-slate-700/60'
          }`}
          title={isMuted ? 'Unmute AI Voice' : 'Mute AI Voice'}
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>

        {/* Expandable Chat Panel Button */}
        <button
          onClick={onToggleChat}
          className="relative p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/60 transition-all active:scale-95"
          title="Open Conversation History"
        >
          <MessageSquare className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-bold text-[10px] flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Settings Dialog Button */}
        <button
          onClick={onOpenSettings}
          className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/60 transition-all active:scale-95"
          title="App Settings & Developer Info"
        >
          <Settings className="w-5 h-5" />
        </button>

        {/* End Call Button */}
        <button
          onClick={onEndCall}
          className="p-3 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20 transition-all active:scale-95"
          title="End Conversation"
        >
          <PhoneOff className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
