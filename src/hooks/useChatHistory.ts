import { useState, useEffect, useCallback } from 'react';
import { ChatMessage } from '../types';

const STORAGE_KEY = 'ai_saathi_chat_history';

export function useChatHistory(initialMessages: ChatMessage[] = []) {
  const [messages, setMessagesState] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load chat history from localStorage:', e);
    }
    return initialMessages;
  });

  // Automatically sync to localStorage whenever messages change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      console.warn('Failed to save chat history to localStorage:', e);
    }
  }, [messages]);

  const setMessages = useCallback((value: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => {
    setMessagesState(value);
  }, []);

  const addMessage = useCallback((msg: ChatMessage) => {
    setMessagesState((prev) => [...prev, msg]);
  }, []);

  const clearMessages = useCallback(() => {
    setMessagesState([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
  }, []);

  return {
    messages,
    setMessages,
    addMessage,
    clearMessages,
  };
}
