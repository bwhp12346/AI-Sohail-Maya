import React, { useState, useEffect, useCallback, useRef } from 'react';
import { TalkingAvatar } from './components/AIAvatar/TalkingAvatar';
import { CallBar } from './components/CallControls/CallBar';
import { ChatPanel } from './components/ChatPanel/ChatPanel';
import { SettingsModal } from './components/Settings/SettingsModal';
import { WelcomeScreen } from './components/WelcomeScreen';
import { QuickQuestionsBar } from './components/QuickQuestions/QuickQuestionsBar';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useChatHistory } from './hooks/useChatHistory';
import { ttsService } from './services/ttsService';
import { sendChatMessage } from './services/aiService';
import { ambianceService } from './services/ambianceService';
import {
  ChatMessage,
  AppSettings,
  AvatarState,
  QuickQuestion,
} from './types';
import { DEFAULT_SETTINGS, DEVELOPER_INFO } from './data/initialData';

export default function App() {
  const [isCallActive, setIsCallActive] = useState(false);
  const [avatarState, setAvatarState] = useState<AvatarState>('idle');
  const { messages, setMessages, clearMessages } = useChatHistory();
  const [currentSubtitle, setCurrentSubtitle] = useState<string>('');
  const [isMuted, setIsMuted] = useState(false);

  // UI Drawer states
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isQuickQuestionsOpen, setIsQuickQuestionsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Settings state (Persisted in localStorage)
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem('ai_saathi_settings');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch (_) {
      return DEFAULT_SETTINGS;
    }
  });

  const updateSettings = useCallback((newPartial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newPartial };
      try {
        localStorage.setItem('ai_saathi_settings', JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });
  }, []);

  // Handle user input message sending to AI
  const handleUserMessage = useCallback(
    async (text: string) => {
      if (!text || !text.trim()) return;

      // Stop any active TTS audio immediately
      ttsService.stop();

      const userMsg: ChatMessage = {
        id: Date.now().toString(),
        sender: 'user',
        text: text.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, userMsg]);
      setAvatarState('thinking');
      setCurrentSubtitle('Ayesha is thinking...');

      try {
        const response = await sendChatMessage({
          message: text,
          history: messages,
          provider: settings.provider,
          openAiApiKey: settings.openAiApiKey,
          language: settings.language,
        });

        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: response.responseText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages((prev) => [...prev, aiMsg]);
        setCurrentSubtitle(response.responseText);

        // Play TTS Voice if enabled & not muted
        if (settings.voiceEnabled && !isMuted) {
          setAvatarState('speaking');
          ttsService.speak(response.responseText, {
            volume: settings.voiceVolume,
            speed: settings.voiceSpeed,
            onStart: () => setAvatarState('speaking'),
            onEnd: () => {
              setAvatarState('idle');
              // If hands-free mode is enabled, auto-start microphone after AI finishes
              if (settings.handsFreeMode && isCallActive) {
                setTimeout(() => {
                  startListening();
                }, 600);
              }
            },
            onError: () => {
              setAvatarState('idle');
            },
          });
        } else {
          // If voice muted, show subtitle briefly then return idle
          setAvatarState('speaking');
          setTimeout(() => {
            setAvatarState('idle');
            if (settings.handsFreeMode && isCallActive) {
              startListening();
            }
          }, 3500);
        }
      } catch (err: any) {
        console.error('Error in handleUserMessage:', err);
        setAvatarState('error');
        const errText =
          err?.message ||
          'Kripya internet check karein aur dobara try karein.';
        setCurrentSubtitle(errText);

        const errorMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: errText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, errorMsg]);

        setTimeout(() => setAvatarState('idle'), 4000);
      }
    },
    [messages, settings, isMuted, isCallActive]
  );

  // Speech Recognition hook
  const {
    isListening,
    interimTranscript,
    errorMessage,
    startListening,
    stopListening,
  } = useSpeechRecognition({
    language: settings.language,
    onResult: (finalText) => {
      stopListening();
      handleUserMessage(finalText);
    },
    onError: (err) => {
      console.warn('Speech error:', err);
      if (avatarState === 'listening') {
        setAvatarState('idle');
      }
    },
  });

  // Control Background Ambiance Audio
  useEffect(() => {
    if (isCallActive) {
      ambianceService.setAmbiance(settings.ambiance);
    } else {
      ambianceService.stop();
    }
    return () => {
      ambianceService.stop();
    };
  }, [isCallActive, settings.ambiance]);

  // Keep subtitle updated with interim voice transcript
  useEffect(() => {
    if (isListening) {
      setAvatarState('listening');
      setCurrentSubtitle(interimTranscript ? `"${interimTranscript}"` : 'Listening...');
    }
  }, [isListening, interimTranscript]);

  // Handle Microphone Button Click / Interrupt
  const handleMicClick = useCallback(() => {
    if (avatarState === 'speaking') {
      // INTERRUPT FEATURE
      ttsService.stop();
      setAvatarState('listening');
      startListening();
      return;
    }

    if (isListening) {
      stopListening();
      setAvatarState('idle');
    } else {
      ttsService.stop();
      setAvatarState('listening');
      startListening();
    }
  }, [avatarState, isListening, startListening, stopListening]);

  // Handle Start Call from Welcome Screen
  const handleStartCall = () => {
    setIsCallActive(true);
    setAvatarState('idle');

    // Add initial greeting message if empty
    if (messages.length === 0) {
      const greetingText =
        'Assalam-o-Alaikum! Main Ayesha AI hoon. Main aapki kya madad kar sakti hoon?';
      const initialMsg: ChatMessage = {
        id: 'init_1',
        sender: 'ai',
        text: greetingText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages([initialMsg]);
      setCurrentSubtitle(greetingText);

      if (settings.voiceEnabled && !isMuted) {
        setAvatarState('speaking');
        ttsService.speak(greetingText, {
          volume: settings.voiceVolume,
          speed: settings.voiceSpeed,
          onStart: () => setAvatarState('speaking'),
          onEnd: () => setAvatarState('idle'),
        });
      }
    }
  };

  // Handle End Call
  const handleEndCall = () => {
    ttsService.stop();
    ambianceService.stop();
    stopListening();
    setIsCallActive(false);
    setAvatarState('idle');
    setCurrentSubtitle('');
  };

  // Clear conversation history
  const handleClearData = () => {
    clearMessages();
    setCurrentSubtitle('');
    ttsService.stop();
    stopListening();
    setAvatarState('idle');
  };

  // Replay audio for any chat message
  const handleReplayAudio = (text: string) => {
    ttsService.stop();
    setAvatarState('speaking');
    setCurrentSubtitle(text);
    ttsService.speak(text, {
      volume: settings.voiceVolume,
      speed: settings.voiceSpeed,
      onStart: () => setAvatarState('speaking'),
      onEnd: () => setAvatarState('idle'),
    });
  };

  if (!isCallActive) {
    return (
      <WelcomeScreen
        onStartCall={handleStartCall}
        onSelectQuickTopic={(prompt) => {
          handleStartCall();
          setTimeout(() => handleUserMessage(prompt), 300);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col justify-between p-2 sm:p-4 md:p-6 select-none overflow-hidden font-sans">
      {/* MAIN VIDEO CALL CONTAINER */}
      <main className="flex-1 w-full max-w-5xl mx-auto flex flex-col justify-between relative">
        <TalkingAvatar
          state={avatarState}
          currentSubtitle={currentSubtitle}
          isMuted={isMuted}
          onInterrupt={handleMicClick}
          showTextResponses={settings.showTextResponses}
        />

        {/* BOTTOM CALL CONTROLS */}
        <CallBar
          avatarState={avatarState}
          isListening={isListening}
          isMuted={isMuted}
          handsFreeMode={settings.handsFreeMode}
          unreadCount={messages.length}
          onMicClick={handleMicClick}
          onToggleMute={() => setIsMuted((prev) => !prev)}
          onToggleChat={() => setIsChatOpen((prev) => !prev)}
          onOpenQuickQuestions={() => setIsQuickQuestionsOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onEndCall={handleEndCall}
        />
      </main>

      {/* CHAT TRANSCRIPT PANEL */}
      <ChatPanel
        isOpen={isChatOpen}
        messages={messages}
        onClose={() => setIsChatOpen(false)}
        onSendMessage={handleUserMessage}
        onClearMessages={handleClearData}
        onReplayAudio={handleReplayAudio}
      />

      {/* QUICK QUESTIONS DRAWER */}
      <QuickQuestionsBar
        isOpen={isQuickQuestionsOpen}
        onClose={() => setIsQuickQuestionsOpen(false)}
        onSelectQuestion={(q: QuickQuestion) => {
          handleUserMessage(q.prompt);
        }}
      />

      {/* SETTINGS & DEVELOPER INFO MODAL */}
      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onClearData={handleClearData}
      />
    </div>
  );
}
