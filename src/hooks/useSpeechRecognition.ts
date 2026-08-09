import { useState, useEffect, useRef, useCallback } from 'react';
import { LanguageMode } from '../types';

interface UseSpeechRecognitionProps {
  language: LanguageMode;
  onResult: (transcript: string) => void;
  onError?: (error: string) => void;
}

export function useSpeechRecognition({
  language,
  onResult,
  onError,
}: UseSpeechRecognitionProps) {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasSupport, setHasSupport] = useState(true);

  const recognitionRef = useRef<any>(null);

  // Determine standard speech language code
  const getLanguageCode = useCallback((mode: LanguageMode) => {
    switch (mode) {
      case 'ur':
        return 'ur-PK';
      case 'roman-urdu':
        return 'ur-PK'; // Urdu recognition works best for speech input, handles Roman translation on model side
      case 'en':
        return 'en-US';
      case 'auto':
      default:
        // Default to Urdu/English regional locale
        return 'ur-PK';
    }
  }, []);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setHasSupport(false);
      setErrorMessage('Speech Recognition is not supported in this browser. You can type messages in chat.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang = getLanguageCode(language);

      recognition.onstart = () => {
        setIsListening(true);
        setInterimTranscript('');
        setErrorMessage(null);
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }

        if (interim) {
          setInterimTranscript(interim);
        }

        if (final) {
          setInterimTranscript('');
          onResult(final);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error event:', event.error);
        setIsListening(false);
        setInterimTranscript('');

        let message = 'Microphone input error.';
        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
          message = 'Microphone permission was denied. Please allow microphone access in browser settings.';
        } else if (event.error === 'no-speech') {
          message = 'No speech was detected. Please try speaking again.';
        } else if (event.error === 'network') {
          message = 'Network error while recognizing speech.';
        }

        setErrorMessage(message);
        if (onError) onError(message);
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
    } catch (e: any) {
      console.error('Failed to initialize SpeechRecognition:', e);
      setHasSupport(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (_) {}
      }
    };
  }, [language, getLanguageCode, onResult, onError]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
      setErrorMessage('Speech recognition is not initialized or unsupported.');
      return;
    }

    try {
      setErrorMessage(null);
      recognitionRef.current.lang = getLanguageCode(language);
      recognitionRef.current.start();
    } catch (err: any) {
      // If already started, stop and restart
      if (err.name === 'InvalidStateError' || err.message?.includes('already started')) {
        try {
          recognitionRef.current.stop();
          setTimeout(() => {
            recognitionRef.current.start();
          }, 150);
        } catch (_) {}
      } else {
        console.error('Error starting recognition:', err);
      }
    }
  }, [language, getLanguageCode]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch (_) {}
      setIsListening(false);
    }
  }, [isListening]);

  return {
    isListening,
    interimTranscript,
    errorMessage,
    hasSupport,
    startListening,
    stopListening,
    setErrorMessage,
  };
}
