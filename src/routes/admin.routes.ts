import { Router, Request, Response } from 'express';
import {
  AdminLoginBody,
  AdminStatusBody,
  AdminImportBody,
  AuthenticatedAdminRequest
} from '../types/feedback.types.js';
import { ENV } from '../config/env.js';
import { createAdminToken, requireAdminAuth } from '../middleware/auth.js';
import {
  getAllFeedbacks,
  getFeedbackStats,
  updateFeedbackStatus,
  deleteFeedback,
  exportFeedbacks,
  importFeedbacks
} from '../db.js';

const router = Router();

// POST /api/admin/login - Authenticate admin credentials and generate session token
router.post('/login', (req: Request, res: Response): void => {
  const { username, password } = req.body as AdminLoginBody;

  if (!username || !password) {
    res.status(400).json({
      success: false,
      error: 'Username dan password admin wajib diisi.'
    });
    return;
  }

  if (username === ENV.ADMIN_USERNAME && password === ENV.ADMIN_PASSWORD) {
    const token = createAdminToken(username);
    res.status(200).json({
      success: true,
      message: 'Login berhasil.',
      data: {
        token,
        username,
        expiresIn: '7d'
      }
    });
  } else {
    res.status(401).json({
      success: false,
      error: 'Kombinasi username atau password salah.'
    });
  }
});

// GET /api/admin/verify - Verify admin session token validity
router.get('/verify', requireAdminAuth, (req: AuthenticatedAdminRequest, res: Response): void => {
  res.status(200).json({
    success: true,
    username: req.adminUser || ENV.ADMIN_USERNAME
  });
});

// GET /api/admin/feedback - Retrieve all feedback and aggregated statistics
router.get('/feedback', requireAdminAuth, (req: AuthenticatedAdminRequest, res: Response): void => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;

    const feedbacks = getAllFeedbacks({ status, category, search });
    const stats = getFeedbackStats();

    res.status(200).json({
      success: true,
      data: {
        total: feedbacks.length,
        stats,
        feedbacks
      }
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'Gagal mengambil data feedback.'
    });
  }
});

// GET /api/admin/feedback/export - Export feedback data in JSON or CSV format
router.get('/feedback/export', requireAdminAuth, (req: AuthenticatedAdminRequest, res: Response): void => {
  try {
    const format = (req.query.format as string)?.toLowerCase() === 'csv' ? 'csv' : 'json';
    const exported = exportFeedbacks(format);

    res.setHeader('Content-Type', exported.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${exported.filename}"`);
    res.status(200).send(exported.content);
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'Gagal mengekspor data feedback.'
    });
  }
});

// POST /api/admin/feedback/import - Import feedback data in JSON or CSV format
router.post('/feedback/import', requireAdminAuth, (req: AuthenticatedAdminRequest, res: Response): void => {
  try {
    const { raw, data, mode = 'merge', format = 'json' } = req.body as AdminImportBody & {
      data?: Array<Record<string, unknown>>;
    };

    if (mode !== 'merge' && mode !== 'replace') {
      res.status(400).json({
        success: false,
        error: 'Mode impor tidak valid. Pilih "merge" (gabungkan) atau "replace" (timpa semua).'
      });
      return;
    }

    const payload = Array.isArray(data) ? data : raw;
    if (!payload || (typeof payload === 'string' && !payload.trim())) {
      res.status(400).json({
        success: false,
        error: 'Konten data masukan tidak boleh kosong.'
      });
      return;
    }

    const importedResult = importFeedbacks(payload, mode, format);

    res.status(200).json({
      success: true,
      message: `Berhasil mengimpor ${importedResult.importedCount} data masukan (${mode === 'replace' ? 'Data diganti' : 'Data digabungkan'}).`,
      data: importedResult
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      error: err.message || 'Gagal memproses impor data feedback.'
    });
  }
});

// PATCH /api/admin/feedback/:id/status - Update feedback processing status
router.patch('/feedback/:id/status', requireAdminAuth, (req: AuthenticatedAdminRequest, res: Response): void => {
  try {
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const id = parseInt(String(idParam), 10);
    const { status } = req.body as AdminStatusBody;

    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: 'ID masukan tidak valid.'
      });
      return;
    }

    const validStatuses = ['new', 'unread', 'reviewed', 'resolved'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        error: 'Status tidak valid. Harus salah satu dari: unread (new), reviewed, resolved.'
      });
      return;
    }

    const normalizedStatus: 'unread' | 'reviewed' | 'resolved' = status === 'new' ? 'unread' : status as any;
    const updated = updateFeedbackStatus(id, normalizedStatus);
    if (!updated) {
      res.status(404).json({
        success: false,
        error: `Masukan dengan ID #${id} tidak ditemukan.`
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: `Status masukan #${id} berhasil diperbarui menjadi '${normalizedStatus}'.`,
      data: { id, status: normalizedStatus }
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'Gagal memperbarui status masukan.'
    });
  }
});

// DELETE /api/admin/feedback/:id - Delete feedback record
router.delete('/feedback/:id', requireAdminAuth, (req: AuthenticatedAdminRequest, res: Response): void => {
  try {
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const id = parseInt(String(idParam), 10);
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: 'ID masukan tidak valid.'
      });
      return;
    }

    const deleted = deleteFeedback(id);
    if (!deleted) {
      res.status(404).json({
        success: false,
        error: `Masukan dengan ID #${id} tidak ditemukan.`
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: `Masukan dengan ID #${id} berhasil dihapus.`
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'Gagal menghapus data masukan.'
    });
  }
});

export default router;
