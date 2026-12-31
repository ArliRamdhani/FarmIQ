import { Request } from 'express';

// Gemini API REST Interfaces
export interface GeminiPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}

export interface GeminiContent {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

export interface GeminiSystemInstruction {
  parts: Array<{ text: string }>;
}

export interface GeminiGenerationConfig {
  temperature?: number;
  topP?: number;
  topK?: number;
  maxOutputTokens?: number;
}

export interface GeminiRequestPayload {
  systemInstruction?: GeminiSystemInstruction;
  contents: GeminiContent[];
  generationConfig?: GeminiGenerationConfig;
}

export interface GeminiCandidate {
  content?: {
    parts?: Array<{ text?: string }>;
    role?: string;
  };
  finishReason?: string;
}

export interface GeminiResponse {
  candidates?: GeminiCandidate[];
  error?: {
    code: number;
    message: string;
    status: string;
  };
}

// Chat API Request & Response Types
export type ServiceModeKey = 'consultation' | 'diagnosis' | 'market';

export interface ChatHistoryItem {
  role: 'user' | 'model';
  text: string;
}

export interface ChatRequestBody {
  prompt?: string;
  mode?: ServiceModeKey;
  history?: string; // JSON string of ChatHistoryItem[]
}

export interface MulterChatRequest extends Request {
  body: ChatRequestBody;
  files?: any;
  file?: Express.Multer.File;
}

export interface ChatApiResponseSuccess {
  success: true;
  reply: string;
  model: string;
  hasImage: boolean;
  hasAudio: boolean;
  timestamp: string;
}

export interface ChatApiResponseError {
  success: false;
  error: string;
}

export type ChatApiResponse = ChatApiResponseSuccess | ChatApiResponseError;
