import fetch from 'node-fetch';
import { ENV, FALLBACK_MODELS } from '../config/env.js';
import { MODE_SYSTEM_INSTRUCTIONS } from '../config/prompts.js';
import {
  GeminiPart,
  GeminiRequestPayload,
  GeminiResponse,
  ServiceModeKey
} from '../types/chat.types.js';

export interface GenerateChatOptions {
  prompt?: string;
  imageFile?: Express.Multer.File;
  audioFile?: Express.Multer.File;
  mode?: ServiceModeKey;
  historyRaw?: string;
}

export interface GenerateChatResult {
  reply: string;
  model: string;
  hasImage: boolean;
  hasAudio: boolean;
}

export async function generateGeminiChat(options: GenerateChatOptions): Promise<GenerateChatResult> {
  const apiKey = ENV.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY tidak dikonfigurasi pada server (.env).');
  }

  const { prompt, imageFile, audioFile, mode = 'consultation', historyRaw } = options;

  if (!prompt && !imageFile && !audioFile) {
    throw new Error('Harap masukkan pertanyaan (prompt), unggah gambar, atau lampirkan rekaman suara/audio.');
  }

  // Build Gemini parts payload for the latest user turn
  const parts: GeminiPart[] = [];

  // Encode image buffer to Base64 in-memory
  if (imageFile) {
    const imageBase64 = imageFile.buffer.toString('base64');
    const mime = imageFile.mimetype.split(';')[0];
    parts.push({
      inlineData: {
        mimeType: mime,
        data: imageBase64
      }
    });
  }

  // Encode audio buffer to Base64 in-memory
  if (audioFile) {
    const audioBase64 = audioFile.buffer.toString('base64');
    const mime = audioFile.mimetype.split(';')[0];
    parts.push({
      inlineData: {
        mimeType: mime,
        data: audioBase64
      }
    });
  }

  // Append text prompt with smart fallback
  let defaultFallback = 'Tolong analisa kondisi tanaman atau hewan pada gambar ini dan berikan diagnosa lengkap serta langkah penanganan terbaik.';
  if (audioFile && !imageFile) {
    defaultFallback = 'Tolong dengarkan dan jawab pertanyaan atau instruksi dari rekaman suara/audio ini secara lengkap, praktis, dan solutif.';
  } else if (audioFile && imageFile) {
    defaultFallback = 'Tolong dengarkan rekaman suara serta analisa gambar yang saya lampirkan, lalu berikan solusi agronomi/veteriner terbaik.';
  }

  const finalPrompt = prompt || defaultFallback;
  parts.push({ text: finalPrompt });

  // Select mode-specific system instruction
  const selectedSystemInstruction = MODE_SYSTEM_INSTRUCTIONS[mode] || MODE_SYSTEM_INSTRUCTIONS.consultation;

  // Parse multi-turn history (keeping up to last 10 exchanges / 20 messages)
  let historyTurns: Array<{ role: 'user' | 'model'; parts: GeminiPart[] }> = [];
  if (historyRaw) {
    try {
      const parsed = typeof historyRaw === 'string' ? JSON.parse(historyRaw) : historyRaw;
      if (Array.isArray(parsed)) {
        historyTurns = parsed
          .filter(item => item && (item.role === 'user' || item.role === 'model') && typeof item.text === 'string' && item.text.trim().length > 0)
          .slice(-10)
          .map(item => ({
            role: item.role === 'user' ? 'user' : 'model',
            parts: [{ text: item.text.trim() }]
          }));
      }
    } catch (err) {
      console.warn('Failed to parse chat history in gemini.service:', err);
    }
  }

  // Construct Gemini request payload
  const geminiPayload: GeminiRequestPayload = {
    systemInstruction: selectedSystemInstruction,
    contents: [
      ...historyTurns,
      {
        role: 'user',
        parts: parts
      }
    ],
    generationConfig: {
      temperature: 0.4,
      topP: 0.95,
      topK: 40,
      maxOutputTokens: 2048
    }
  };

  // Model resolution with fallback
  const modelsToTry = [ENV.GEMINI_MODEL, ...FALLBACK_MODELS.filter(m => m !== ENV.GEMINI_MODEL)];
  let lastErrorMessage = '';
  let successfulResponseData: GeminiResponse | null = null;
  let usedModel = ENV.GEMINI_MODEL;

  for (const modelCandidate of modelsToTry) {
    const geminiApiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelCandidate}:generateContent?key=${apiKey}`;

    try {
      const geminiResponse = await fetch(geminiApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(geminiPayload)
      });

      if (geminiResponse.ok) {
        successfulResponseData = (await geminiResponse.json()) as GeminiResponse;
        usedModel = modelCandidate;
        break;
      } else {
        const errJson = (await geminiResponse.json().catch(() => ({}))) as GeminiResponse;
        lastErrorMessage = errJson.error?.message || `HTTP ${geminiResponse.status} ${geminiResponse.statusText}`;
        console.warn(`⚠️ Model ${modelCandidate} failed (${lastErrorMessage}). Trying next fallback candidate...`);
      }
    } catch (netErr: any) {
      lastErrorMessage = netErr.message || 'Network communication error with Google AI Studio';
      console.warn(`⚠️ Network failure with model ${modelCandidate}. Trying next fallback candidate...`);
    }
  }

  if (!successfulResponseData) {
    throw new Error(`Semua model Gemini gagal merespons. Galat terakhir: ${lastErrorMessage}`);
  }

  const candidate = successfulResponseData.candidates?.[0];
  const replyText = candidate?.content?.parts?.map(p => p.text || '').join('').trim();

  if (!replyText) {
    throw new Error('Model AI tidak menghasilkan respons teks yang valid.');
  }

  return {
    reply: replyText,
    model: usedModel,
    hasImage: !!imageFile,
    hasAudio: !!audioFile
  };
}
