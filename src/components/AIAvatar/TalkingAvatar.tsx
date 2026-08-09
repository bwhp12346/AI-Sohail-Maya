import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  Volume2,
  Sparkles,
  CameraOff,
  Radio,
  Wifi,
  ShieldCheck,
  Globe,
} from 'lucide-react';
import { AvatarState } from '../../types';
import avatarImg from '../../assets/images/ayesha_ai_avatar_1786263107910.jpg';

interface TalkingAvatarProps {
  state: AvatarState;
  currentSubtitle?: string;
  isMuted?: boolean;
  onInterrupt?: () => void;
  showTextResponses?: boolean;
}

export const TalkingAvatar: React.FC<TalkingAvatarProps> = ({
  state,
  currentSubtitle,
  isMuted = false,
  onInterrupt,
  showTextResponses = true,
}) => {
  const [isBlinking, setIsBlinking] = useState(false);
  const [mouthFrame, setMouthFrame] = useState(0); // 0 (closed) to 3 (open wide)
  const [audioBars, setAudioBars] = useState<number[]>([30, 50, 80, 40, 60, 90, 45, 70]);

  // Natural Blinking loop (every 3 to 5 seconds)
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 200);
    }, 3800 + Math.random() * 1200);

    return () => clearInterval(blinkInterval);
  }, []);

  // Mouth & Audio wave animation while speaking
  useEffect(() => {
    let mouthInterval: any = null;
    let waveInterval: any = null;

    if (state === 'speaking') {
      mouthInterval = setInterval(() => {
        setMouthFrame((prev) => (prev + Math.floor(Math.random() * 3) + 1) % 4);
      }, 120);

      waveInterval = setInterval(() => {
        setAudioBars([
          Math.floor(20 + Math.random() * 80),
          Math.floor(30 + Math.random() * 70),
          Math.floor(40 + Math.random() * 60),
          Math.floor(25 + Math.random() * 75),
          Math.floor(35 + Math.random() * 65),
          Math.floor(50 + Math.random() * 50),
          Math.floor(30 + Math.random() * 70),
          Math.floor(20 + Math.random() * 80),
        ]);
      }, 100);
    } else {
      setMouthFrame(0);
      setAudioBars([15, 20, 15, 25, 20, 15, 20, 15]);
    }

    return () => {
      if (mouthInterval) clearInterval(mouthInterval);
      if (waveInterval) clearInterval(waveInterval);
    };
  }, [state]);

  // Status badge style helper
  const getStatusBadge = () => {
    switch (state) {
      case 'listening':
        return {
          label: 'Ayesha is listening...',
          color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          dot: 'bg-emerald-400 animate-ping',
        };
      case 'thinking':
        return {
          label: 'Ayesha is thinking...',
          color: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          dot: 'bg-amber-400 animate-spin',
        };
      case 'speaking':
        return {
          label: 'Ayesha is speaking...',
          color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
          dot: 'bg-cyan-400 animate-pulse',
        };
      case 'error':
        return {
          label: 'Connection issue',
          color: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
          dot: 'bg-rose-400',
        };
      case 'idle':
      default:
        return {
          label: 'Ayesha AI • Online',
          color: 'bg-slate-800/80 text-emerald-400 border-slate-700/60',
          dot: 'bg-emerald-500',
        };
    }
  };

  const statusInfo = getStatusBadge();

  return (
    <div className="relative w-full h-full min-h-[480px] sm:min-h-[560px] md:min-h-[620px] bg-slate-950 rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col justify-between p-4 md:p-6 select-none">
      {/* Background ambient lighting */}
      <div className="absolute inset-0 bg-radial from-slate-900/90 via-slate-950 to-black pointer-events-none" />

      {/* Dynamic glowing aura around AI character */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-96 sm:h-96 md:w-[480px] md:h-[480px] rounded-full blur-3xl transition-all duration-700 pointer-events-none opacity-40 ${
          state === 'speaking'
            ? 'bg-cyan-500/40 scale-110'
            : state === 'listening'
            ? 'bg-emerald-500/40 scale-105'
            : state === 'thinking'
            ? 'bg-amber-500/40 scale-95'
            : 'bg-indigo-600/20'
        }`}
      />

      {/* TOP BAR OVERLAY */}
      <div className="relative z-20 flex items-center justify-between gap-3 w-full backdrop-blur-md bg-slate-900/60 p-3 md:p-4 rounded-xl border border-slate-800/80 shadow-lg">
        {/* Character identity */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 md:w-11 md:h-11 rounded-full overflow-hidden ring-2 ring-emerald-500/40">
              <img
                src={avatarImg}
                alt="Ayesha AI"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <span
              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-slate-900 ${statusInfo.dot}`}
            />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-base md:text-lg font-semibold text-white tracking-wide">
                Ayesha AI
              </h2>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 font-medium">
                Virtual Assistant
              </span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> 18+ Fictional
              Character
            </p>
          </div>
        </div>

        {/* Live Call Status Pill */}
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium backdrop-blur-md transition-all duration-300 ${statusInfo.color}`}
        >
          <span className={`w-2 h-2 rounded-full ${statusInfo.dot}`} />
          <span>{statusInfo.label}</span>
        </div>
      </div>

      {/* CENTER AVATAR DISPLAY AREA */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center my-2 sm:my-4">
        {/* Click-to-interrupt handler if AI is speaking */}
        <div
          onClick={() => {
            if (state === 'speaking' && onInterrupt) {
              onInterrupt();
            }
          }}
          className={`relative group cursor-pointer ${
            state === 'speaking' ? 'hover:scale-[1.01] active:scale-[0.99]' : ''
          }`}
          title={state === 'speaking' ? 'Tap anywhere on avatar to interrupt' : undefined}
        >
          {/* Animated Equalizer Wave Ring */}
          <div className="absolute -inset-4 sm:-inset-6 rounded-full flex items-center justify-center pointer-events-none opacity-80">
            <div
              className={`w-full h-full rounded-full border-2 transition-all duration-500 ${
                state === 'speaking'
                  ? 'border-cyan-400/50 animate-pulse scale-105 shadow-[0_0_30px_rgba(34,211,238,0.3)]'
                  : state === 'listening'
                  ? 'border-emerald-400/50 animate-ping'
                  : 'border-slate-800'
              }`}
            />
          </div>

          {/* Avatar Base Frame */}
          <motion.div
            animate={
              state === 'speaking'
                ? { y: [0, -4, 0], rotate: [0, 0.5, -0.5, 0] }
                : state === 'listening'
                ? { scale: [1, 1.015, 1] }
                : { y: [0, -3, 0] }
            }
            transition={{
              repeat: Infinity,
              duration: state === 'speaking' ? 2.5 : 4,
              ease: 'easeInOut',
            }}
            className="relative w-56 h-56 sm:w-72 sm:h-72 md:w-80 md:h-80 lg:w-96 lg:h-96 rounded-full overflow-hidden ring-4 ring-slate-800/80 shadow-2xl bg-slate-900 border-2 border-slate-700/50"
          >
            {/* Primary Portrait Image */}
            <img
              src={avatarImg}
              alt="Ayesha AI Video Stream"
              className="w-full h-full object-cover transition-transform duration-500"
              referrerPolicy="no-referrer"
            />

            {/* Simulated Natural Eye Blink Overlay */}
            {isBlinking && (
              <div className="absolute top-[32%] left-[28%] right-[28%] h-[8%] bg-[#2a1d17]/95 rounded-full blur-[0.5px] transition-all duration-75 pointer-events-none" />
            )}

            {/* Dynamic Interactive SVG Mouth Lip-Sync Animation Layer */}
            {state === 'speaking' && (
              <div className="absolute top-[61%] left-[45.5%] w-[10%] h-[6%] flex items-center justify-center pointer-events-none">
                <svg
                  viewBox="0 0 100 60"
                  className="w-full h-full filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
                >
                  {/* Upper lip */}
                  <path
                    d="M 10 20 Q 50 10 90 20 Q 50 25 10 20 Z"
                    fill="#a33d43"
                  />
                  {/* Open mouth cavity & teeth/tongue based on mouthFrame */}
                  <path
                    d={`M 15 22 Q 50 ${25 + mouthFrame * 9} 85 22 Q 50 ${18 + mouthFrame * 3} 15 22 Z`}
                    fill="#3b0f13"
                  />
                  {/* Tongue accent when mouth opens wide */}
                  {mouthFrame > 1 && (
                    <ellipse
                      cx="50"
                      cy={35 + mouthFrame * 2}
                      rx="18"
                      ry="8"
                      fill="#d96b72"
                    />
                  )}
                  {/* Lower lip */}
                  <path
                    d={`M 10 20 Q 50 ${30 + mouthFrame * 10} 90 20 Q 50 ${24 + mouthFrame * 7} 10 20 Z`}
                    fill="#b84d54"
                  />
                </svg>
              </div>
            )}

            {/* Speaking/Thinking Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-80" />
          </motion.div>

          {/* Interrupt prompt overlay when hovering while speaking */}
          {state === 'speaking' && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-slate-900/90 text-cyan-300 text-xs px-3 py-1 rounded-full border border-cyan-500/40 shadow-lg backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity">
              Tap to Interrupt
            </div>
          )}
        </div>

        {/* VOICE WAVE EQUALIZER DISPLAY */}
        <div className="flex items-center gap-1.5 h-8 mt-4 px-4 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 backdrop-blur-md">
          <Volume2 className="w-4 h-4 text-slate-400 mr-1" />
          {audioBars.map((barHeight, idx) => (
            <div
              key={idx}
              className={`w-1 rounded-full transition-all duration-150 ${
                state === 'speaking'
                  ? 'bg-cyan-400'
                  : state === 'listening'
                  ? 'bg-emerald-400'
                  : 'bg-slate-700'
              }`}
              style={{ height: `${Math.max(15, barHeight)}%` }}
            />
          ))}
        </div>
      </div>

      {/* SUBTITLE & LIVE SPEECH RESPONSE TEXT OVERLAY */}
      {showTextResponses && currentSubtitle && (
        <AnimatePresence mode="wait">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="relative z-20 w-full mb-3 px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800/90 backdrop-blur-md shadow-lg text-center"
          >
            <p className="text-sm md:text-base font-medium text-slate-100 leading-relaxed max-w-3xl mx-auto">
              "{currentSubtitle}"
            </p>
          </motion.div>
        </AnimatePresence>
      )}

      {/* USER CAMERA PREVIEW TILE ("Camera Off") */}
      <div className="relative z-20 flex items-center justify-between w-full pt-2 border-t border-slate-800/60">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Globe className="w-3.5 h-3.5 text-slate-500" />
          <span>Urdu • Roman Urdu • English</span>
        </div>

        {/* User tile showing Camera Off */}
        <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800/80 text-xs text-slate-400">
          <CameraOff className="w-3.5 h-3.5 text-rose-400" />
          <span className="font-medium text-slate-300">Your Camera: Off</span>
        </div>
      </div>
    </div>
  );
};
