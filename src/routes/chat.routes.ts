import { Router, Request, Response, NextFunction } from 'express';
import { MulterChatRequest, ServiceModeKey } from '../types/chat.types.js';
import { uploadChatFiles } from '../middleware/upload.js';
import { rateLimiter } from '../middleware/rateLimit.js';
import { generateGeminiChat } from '../services/gemini.service.js';

const router = Router();

// POST /api/chat - Multimodal AI Chat endpoint
router.post(
  '/chat',
  rateLimiter,
  (req: Request, res: Response, next: NextFunction): void => {
    uploadChatFiles(req, res, (err: any) => {
      if (err) {
        res.status(400).json({
          success: false,
          error: err.message || 'Gagal mengunggah file. Pastikan format file dan ukurannya valid.'
        });
        return;
      }
      next();
    });
  },
  async (req: Request, res: Response): Promise<void> => {
    const chatReq = req as MulterChatRequest;
    try {
      const prompt = typeof chatReq.body.prompt === 'string' ? chatReq.body.prompt.trim() : undefined;
      const mode = (chatReq.body.mode as ServiceModeKey) || 'consultation';
      const historyRaw = chatReq.body.history;

      // Identify uploaded files from Multer
      let imageFile: Express.Multer.File | undefined;
      let audioFile: Express.Multer.File | undefined;

      if (chatReq.files) {
        const filesObj = chatReq.files as { [fieldname: string]: Express.Multer.File[] };
        if (filesObj.image && filesObj.image.length > 0) imageFile = filesObj.image[0];
        if (filesObj.audio && filesObj.audio.length > 0) audioFile = filesObj.audio[0];
        if (filesObj.file && filesObj.file.length > 0) {
          const f = filesObj.file[0];
          if (f.mimetype.startsWith('audio/') || f.originalname.match(/\.(mp3|wav|ogg|m4a|webm|aac|flac)$/i)) {
            audioFile = f;
          } else if (f.mimetype.startsWith('image/')) {
            imageFile = f;
          }
        }
      } else if (chatReq.file) {
        if (chatReq.file.mimetype.startsWith('audio/')) {
          audioFile = chatReq.file;
        } else {
          imageFile = chatReq.file;
        }
      }

      if (!prompt && !imageFile && !audioFile) {
        res.status(400).json({
          success: false,
          error: 'Harap masukkan pertanyaan (prompt), unggah gambar, atau lampirkan rekaman suara/audio.'
        });
        return;
      }

      const result = await generateGeminiChat({
        prompt,
        imageFile,
        audioFile,
        mode,
        historyRaw
      });

      res.status(200).json({
        success: true,
        reply: result.reply,
        model: result.model,
        hasImage: result.hasImage,
        hasAudio: result.hasAudio,
        timestamp: new Date().toISOString()
      });

    } catch (error: any) {
      console.error('❌ Error processing /api/chat:', error.message || error);
      res.status(500).json({
        success: false,
        error: error.message || 'Terjadi kesalahan internal saat memproses permintaan AI.'
      });
    }
  }
);

export default router;
