import React from 'react';
import { motion } from 'motion/react';
import { Mic, ShieldCheck, Sparkles, MessageCircle, HeartHandshake } from 'lucide-react';
import avatarImg from '../assets/images/ayesha_ai_avatar_1786263107910.jpg';
import { DEVELOPER_INFO } from '../data/initialData';

interface WelcomeScreenProps {
  onStartCall: () => void;
  onSelectQuickTopic?: (prompt: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStartCall,
  onSelectQuickTopic,
}) => {
  return (
    <div className="relative min-h-screen w-full bg-slate-950 text-white flex flex-col items-center justify-between p-4 sm:p-6 overflow-x-hidden select-none">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 sm:w-[500px] sm:h-[500px] rounded-full bg-emerald-500/15 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-cyan-500/10 blur-[100px] pointer-events-none" />

      {/* Header Branding */}
      <header className="relative z-10 w-full max-w-4xl flex items-center justify-between py-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 p-0.5 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
          <div>
            <h1 className="font-bold text-base sm:text-lg tracking-tight text-white">
              AI Saathi
            </h1>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide">
              Live AI Video Assistant
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Pakistan • 18+ Virtual Character</span>
        </div>
      </header>

      {/* Main Hero Banner */}
      <main className="relative z-10 w-full max-w-xl flex flex-col items-center text-center my-auto py-6">
        {/* Avatar Ring */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="relative mb-6"
        >
          <div className="absolute -inset-3 rounded-full bg-gradient-to-tr from-emerald-500/30 via-cyan-500/20 to-purple-500/30 blur-xl animate-pulse" />
          <div className="relative w-40 h-40 sm:w-48 sm:h-48 md:w-56 md:h-56 rounded-full overflow-hidden ring-4 ring-emerald-500/50 shadow-2xl bg-slate-900 border-2 border-slate-700">
            <img
              src={avatarImg}
              alt="Ayesha AI Avatar"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-slate-900/90 border border-emerald-500/40 backdrop-blur-md text-emerald-400 text-xs font-medium shadow-lg flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Ayesha AI
          </div>
        </motion.div>

        {/* Greeting Text */}
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="space-y-3"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Assalam-o-Alaikum 👋
          </h2>
          <p className="text-base sm:text-lg text-emerald-300 font-medium">
            Main Ayesha AI hoon.
          </p>
          <p className="text-sm sm:text-base text-slate-300 max-w-md mx-auto leading-relaxed">
            Aap mujh se Urdu, Roman Urdu ya English mein baat kar sakte hain.
          </p>
        </motion.div>

        {/* Start Conversation CTA Button */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full max-w-sm mt-8 space-y-3"
        >
          <button
            onClick={onStartCall}
            className="w-full flex items-center justify-center gap-3 py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-base sm:text-lg shadow-xl shadow-emerald-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Mic className="w-6 h-6 shrink-0" />
            <span>🎙 Start Conversation</span>
          </button>

          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Ayesha AI is a fictional virtual assistant. Your camera stays OFF.
          </p>
        </motion.div>
      </main>

      {/* Footer Branding */}
      <footer className="relative z-10 w-full max-w-4xl pt-4 border-t border-slate-900 text-center text-xs text-slate-400 space-y-1">
        <p className="font-medium text-slate-300">
          App Developed by {DEVELOPER_INFO.name}
        </p>
        <p className="text-[11px]">
          Contact: {DEVELOPER_INFO.contact} | {DEVELOPER_INFO.country}
        </p>
      </footer>
    </div>
  );
};
