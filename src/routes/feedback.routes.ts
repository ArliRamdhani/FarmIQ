import { Router, Request, Response } from 'express';
import { FeedbackRequestBody } from '../types/feedback.types.js';
import { addFeedback, FeedbackCategory } from '../db.js';

const router = Router();

const VALID_CATEGORIES: FeedbackCategory[] = [
  'Saran Fitur',
  'Kualitas Jawaban AI',
  'Laporan Bug / Error',
  'Info Pasar & Cuaca',
  'Lainnya'
];

// POST /api/feedback - Public feedback submission endpoint
router.post('/feedback', (req: Request, res: Response): void => {
  try {
    const { name, contact, category, message, rating } = req.body as FeedbackRequestBody;

    const cleanCategory: FeedbackCategory = category && VALID_CATEGORIES.includes(category)
      ? category
      : (!category ? 'Saran Fitur' : category);

    if (!VALID_CATEGORIES.includes(cleanCategory)) {
      res.status(400).json({
        success: false,
        error: 'Kategori masukan tidak valid.'
      });
      return;
    }

    if (!message || typeof message !== 'string' || message.trim().length < 5) {
      res.status(400).json({
        success: false,
        error: 'Pesan masukan minimal harus memiliki 5 karakter.'
      });
      return;
    }

    let parsedRating: number | undefined = undefined;
    if (rating !== undefined && rating !== null) {
      const numRating = Number(rating);
      if (!isNaN(numRating) && numRating >= 1 && numRating <= 5) {
        parsedRating = Math.round(numRating);
      }
    }

    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    const savedRecord = addFeedback({
      name: typeof name === 'string' ? name.trim() : undefined,
      contact: typeof contact === 'string' && contact.trim() ? contact.trim() : undefined,
      category: cleanCategory,
      message: message.trim(),
      rating: parsedRating ?? 5,
      ip_address: String(ip),
      user_agent: String(userAgent)
    });

    res.status(201).json({
      success: true,
      message: 'Terima kasih! Masukan Anda sangat berharga bagi penyempurnaan FarmIQ.',
      data: {
        id: savedRecord.id,
        created_at: savedRecord.created_at
      }
    });

  } catch (error: any) {
    console.error('❌ Error handling /api/feedback:', error);
    res.status(500).json({
      success: false,
      error: 'Terjadi kesalahan sistem saat menyimpan masukan. Silakan coba lagi nanti.'
    });
  }
});

export default router;
