import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Modality } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SYSTEM_INSTRUCTION = `You are Ayesha AI, a fictional adult Pakistani virtual assistant. You are not a real human. You communicate naturally and respectfully with the user. You understand Urdu, Roman Urdu, English, and mixed Urdu-English. Respond naturally in the language used by the user. Maintain conversation context. Give accurate and useful information. If you do not know something or information may be outdated, clearly say so rather than inventing facts. Keep normal answers concise and conversational, but provide detailed explanations when requested. Never pretend to have real-world experiences, emotions, physical presence, or personal memories that you do not actually have. You are a virtual AI character designed for voice/video conversation.`;

async function createServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // AI Chat endpoint
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, history = [], provider = 'gemini', openAiApiKey } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'Message text is required' });
      }

      // 1. OpenAI option check
      if (provider === 'openai' && (openAiApiKey || process.env.OPENAI_API_KEY)) {
        const apiKey = openAiApiKey || process.env.OPENAI_API_KEY;
        try {
          const openAiHistory = history.map((h: any) => ({
            role: h.sender === 'user' ? 'user' : 'assistant',
            content: h.text,
          }));

          const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              messages: [
                { role: 'system', content: SYSTEM_INSTRUCTION },
                ...openAiHistory,
                { role: 'user', content: message },
              ],
              temperature: 0.7,
              max_tokens: 500,
            }),
          });

          if (response.ok) {
            const data = await response.json();
            const reply = data.choices?.[0]?.message?.content || 'I could not generate a response.';
            return res.json({ responseText: reply, providerUsed: 'OpenAI (GPT-4o-mini)' });
          }
        } catch (openAiErr) {
          console.warn('OpenAI call failed, falling back to Gemini:', openAiErr);
        }
      }

      // 2. Default: Gemini API using @google/genai
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
          responseText: 'Assalam-o-Alaikum! Server par Gemini API key set nahi hai. Kripya Secrets panel mein key check karein.',
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      // Format context history for Gemini chat or contents array
      const contentsHistory = history
        .filter((h: any) => h.text)
        .map((h: any) => ({
          role: h.sender === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }],
        }));

      contentsHistory.push({
        role: 'user',
        parts: [{ text: message }],
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: contentsHistory,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        },
      });

      const replyText = response.text || 'Assalam-o-Alaikum! Main aapki kya madad kar sakti hoon?';

      return res.json({
        responseText: replyText,
        providerUsed: 'Google Gemini 3.6 Flash',
      });
    } catch (err: any) {
      console.error('API /api/chat Error:', err);
      return res.status(500).json({
        error: err?.message || 'Server error processing AI conversation',
        responseText: 'Maaf kijiyega, kuch technical issue aaya hai. Kripya dobara try karein.',
      });
    }
  });

  // Gemini TTS endpoint
  app.post('/api/tts', async (req, res) => {
    try {
      const { text, voiceName = 'Kore' } = req.body;
      if (!text) {
        return res.status(400).json({ error: 'Text parameter required' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({ error: 'GEMINI_API_KEY missing' });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-tts-preview',
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (base64Audio) {
        return res.json({ audioBase64: base64Audio });
      } else {
        return res.status(500).json({ error: 'No audio generated' });
      }
    } catch (err: any) {
      console.warn('TTS API non-critical fallback to client WebSpeech:', err?.message || err);
      return res.status(500).json({ error: 'TTS API unavailable, fallback to WebSpeech' });
    }
  });

  // Vite integration in development
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Saathi server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
});
