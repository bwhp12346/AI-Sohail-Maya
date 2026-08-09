import { ChatMessage, AIProvider } from '../types';

export interface SendMessageOptions {
  message: string;
  history: ChatMessage[];
  provider?: AIProvider;
  openAiApiKey?: string;
  language?: string;
}

export interface SendMessageResponse {
  responseText: string;
  providerUsed: string;
}

export async function sendChatMessage(
  options: SendMessageOptions
): Promise<SendMessageResponse> {
  const { message, history, provider = 'gemini', openAiApiKey, language } = options;

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      history: history.map((m) => ({
        sender: m.sender,
        text: m.text,
      })),
      provider,
      openAiApiKey,
      language,
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(
      errData.error || errData.responseText || `Server responded with status ${response.status}`
    );
  }

  const data = await response.json();
  return {
    responseText: data.responseText || 'Assalam-o-Alaikum! Aapka bohut shukriya.',
    providerUsed: data.providerUsed || 'AI Engine',
  };
}
