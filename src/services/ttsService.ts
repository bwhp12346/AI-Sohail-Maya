export interface TTSOptions {
  volume?: number;
  speed?: number;
  gender?: 'female' | 'system';
  language?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onBoundary?: (charIndex: number) => void;
  onError?: (err: any) => void;
}

class TTSService {
  private currentAudio: HTMLAudioElement | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private speechBoundaryInterval: any = null;

  public stop() {
    // Stop audio element if playing
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch (_) {}
      this.currentAudio = null;
    }

    // Stop Web Speech Synthesis
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }

    if (this.speechBoundaryInterval) {
      clearInterval(this.speechBoundaryInterval);
      this.speechBoundaryInterval = null;
    }
  }

  public speak(text: string, options: TTSOptions = {}) {
    this.stop();

    const {
      volume = 1.0,
      speed = 1.0,
      onStart,
      onEnd,
      onBoundary,
      onError,
    } = options;

    if (!text || !text.trim()) return;

    // Clean text for TTS (remove markdown bolding like **, bullet points)
    const cleanText = text
      .replace(/\*+/g, '')
      .replace(/#+/g, '')
      .replace(/`/g, '')
      .trim();

    // Try Gemini TTS server API first
    fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleanText, voiceName: 'Kore' }),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Server TTS unavailable');
        return res.json();
      })
      .then((data) => {
        if (data.audioBase64) {
          const audioUrl = `data:audio/wav;base64,${data.audioBase64}`;
          const audio = new Audio(audioUrl);
          this.currentAudio = audio;
          audio.volume = Math.min(1, Math.max(0, volume));
          audio.playbackRate = Math.min(2, Math.max(0.5, speed));

          audio.onplay = () => {
            if (onStart) onStart();
            // Simulate mouth movement intervals during playback
            this.speechBoundaryInterval = setInterval(() => {
              if (onBoundary) onBoundary(Math.floor(Math.random() * 20));
            }, 120);
          };

          audio.onended = () => {
            if (this.speechBoundaryInterval) {
              clearInterval(this.speechBoundaryInterval);
              this.speechBoundaryInterval = null;
            }
            if (onEnd) onEnd();
            this.currentAudio = null;
          };

          audio.onerror = (e) => {
            console.warn('Audio element error, falling back to Web Speech:', e);
            this.fallbackWebSpeech(cleanText, options);
          };

          audio.play().catch(() => {
            // Browser autoplay restrictions
            this.fallbackWebSpeech(cleanText, options);
          });
        } else {
          this.fallbackWebSpeech(cleanText, options);
        }
      })
      .catch((_) => {
        // Fallback to browser SpeechSynthesis
        this.fallbackWebSpeech(cleanText, options);
      });
  }

  private fallbackWebSpeech(text: string, options: TTSOptions) {
    if (!('speechSynthesis' in window)) {
      if (options.onError) options.onError('Speech synthesis not supported');
      if (options.onEnd) options.onEnd();
      return;
    }

    const {
      volume = 1.0,
      speed = 1.0,
      onStart,
      onEnd,
      onBoundary,
      onError,
    } = options;

    const utterance = new SpeechSynthesisUtterance(text);
    this.currentUtterance = utterance;

    utterance.volume = Math.min(1, Math.max(0, volume));
    utterance.rate = Math.min(2, Math.max(0.5, speed));
    utterance.pitch = 1.15; // Slightly higher pitch for friendly female voice

    // Find best female or Urdu voice
    const voices = window.speechSynthesis.getVoices();
    const isUrdu = /[\u0600-\u06FF]/.test(text) || text.toLowerCase().includes('assalam') || text.toLowerCase().includes('shukriya');

    let selectedVoice = null;

    if (isUrdu) {
      selectedVoice = voices.find(
        (v) => v.lang.startsWith('ur') || v.name.toLowerCase().includes('urdu')
      );
    }

    if (!selectedVoice) {
      // Pick natural female voice
      selectedVoice =
        voices.find(
          (v) =>
            (v.lang.startsWith('en') || v.lang.startsWith('hi') || v.lang.startsWith('ur')) &&
            (v.name.toLowerCase().includes('female') ||
              v.name.toLowerCase().includes('zira') ||
              v.name.toLowerCase().includes('samantha') ||
              v.name.toLowerCase().includes('google') ||
              v.name.toLowerCase().includes('natural'))
        ) || voices[0];
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      if (selectedVoice.lang) utterance.lang = selectedVoice.lang;
    }

    utterance.onstart = () => {
      if (onStart) onStart();
      this.speechBoundaryInterval = setInterval(() => {
        if (onBoundary) onBoundary(Math.floor(Math.random() * 20));
      }, 100);
    };

    utterance.onend = () => {
      if (this.speechBoundaryInterval) {
        clearInterval(this.speechBoundaryInterval);
        this.speechBoundaryInterval = null;
      }
      if (onEnd) onEnd();
      this.currentUtterance = null;
    };

    utterance.onerror = (err) => {
      if (this.speechBoundaryInterval) {
        clearInterval(this.speechBoundaryInterval);
        this.speechBoundaryInterval = null;
      }
      if (onError) onError(err);
      if (onEnd) onEnd();
      this.currentUtterance = null;
    };

    utterance.onboundary = (e) => {
      if (onBoundary) onBoundary(e.charIndex);
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      if (onError) onError(e);
      if (onEnd) onEnd();
    }
  }
}

export const ttsService = new TTSService();
