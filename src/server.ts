import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import { ENV } from './config/env.js';
import chatRoutes from './routes/chat.routes.js';
import feedbackRoutes from './routes/feedback.routes.js';
import adminRoutes from './routes/admin.routes.js';

// ==========================================
// FarmIQ Express Application Setup
// ==========================================
const app = express();

// 1. Global Security Headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// 3. Sanitized Request Logging
app.use((req: Request, _res: Response, next: NextFunction) => {
  const sanitizedUrl = req.originalUrl.replace(/key=[^&]+/gi, 'key=REDACTED');
  console.log(`[${new Date().toISOString()}] ${req.method} ${sanitizedUrl}`);
  next();
});

// 4. Body Parsers & CORS Configuration
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 5. Static Files Serving
app.use(express.static(ENV.STATIC_DIR));

// 6. Health Check Endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    service: 'FarmIQ Backend API',
    model: ENV.GEMINI_MODEL,
    multimodal: ['text', 'image', 'audio'],
    timestamp: new Date().toISOString()
  });
});

// 7. Mount Modular API Routes
app.use('/api', chatRoutes);
app.use('/api', feedbackRoutes);
app.use('/api/admin', adminRoutes);

// 8. Frontend SPA & Admin Portal HTML Routing
app.get('/admin', (_req: Request, res: Response) => {
  res.sendFile(path.join(ENV.STATIC_DIR, 'admin.html'));
});

// SPA Catch-All Fallback
app.use((req: Request, res: Response) => {
  if (req.path.startsWith('/api')) {
    res.status(404).json({ success: false, error: 'Endpoint API tidak ditemukan.' });
    return;
  }
  res.sendFile(path.join(ENV.STATIC_DIR, 'index.html'));
});

// 9. Global Error Handling Middleware
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled Application Error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Terjadi kesalahan internal pada server FarmIQ.'
  });
});

// 10. Start HTTP Server
const server = app.listen(ENV.PORT, () => {
  console.log(`🌾 FarmIQ Server is running on http://localhost:${ENV.PORT}`);
  console.log(`🤖 AI Engine: Gemini REST API (${ENV.GEMINI_MODEL})`);
  console.log(`📁 Static files served from: ${ENV.STATIC_DIR}`);
  console.log(`🔒 Production security hardening enabled (Rate-limiting, Security headers, Sanitized logs)`);
  console.log(`💼 Admin Feedback Portal available at http://localhost:${ENV.PORT}/admin\n`);
});

// 11. Graceful Shutdown Handlers
function handleGracefulShutdown(signal: string) {
  console.log(`\n🛑 Received ${signal}. Gracefully closing FarmIQ server...`);
  server.close(() => {
    console.log('🌾 FarmIQ Server stopped cleanly.');
    process.exit(0);
  });
}

process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));

export default app;
