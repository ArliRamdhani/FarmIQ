import crypto from 'crypto';
import { Response, NextFunction } from 'express';
import { AuthenticatedAdminRequest } from '../types/feedback.types.js';
import { ENV } from '../config/env.js';

export function createAdminToken(username: string): string {
  const timestamp = Date.now();
  const signature = crypto
    .createHmac('sha256', ENV.ADMIN_SESSION_SECRET)
    .update(`${username}:${timestamp}`)
    .digest('hex');
  return Buffer.from(`${username}:${timestamp}:${signature}`).toString('base64');
}

export function verifyAdminToken(token: string): string | null {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const parts = decoded.split(':');
    if (parts.length !== 3) return null;

    const [username, timestampStr, providedSignature] = parts;
    const timestamp = parseInt(timestampStr, 10);
    if (isNaN(timestamp)) return null;

    // 7-day token expiry
    const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
    if (Date.now() - timestamp > maxAgeMs) return null;

    const expectedSignature = crypto
      .createHmac('sha256', ENV.ADMIN_SESSION_SECRET)
      .update(`${username}:${timestamp}`)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf-8');
    const providedBuffer = Buffer.from(providedSignature, 'utf-8');

    if (expectedBuffer.length !== providedBuffer.length) return null;
    if (!crypto.timingSafeEqual(expectedBuffer, providedBuffer)) return null;

    return username;
  } catch {
    return null;
  }
}

export function requireAdminAuth(req: AuthenticatedAdminRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: 'Akses ditolak. Token otentikasi admin diperlukan.'
    });
    return;
  }

  const token = authHeader.substring(7).trim();
  const adminUser = verifyAdminToken(token);
  if (!adminUser) {
    res.status(403).json({
      success: false,
      error: 'Sesi admin tidak valid atau telah kedaluwarsa. Silakan login kembali.'
    });
    return;
  }

  req.adminUser = adminUser;
  next();
}
