import multer from 'multer';

// Process files directly in memory (zero local temporary disk storage)
const storage = multer.memoryStorage();

export const uploadChatFiles = multer({
  storage: storage,
  limits: {
    fileSize: 25 * 1024 * 1024 // 25 MB max per file
  },
  fileFilter: (_req, file, cb) => {
    const isImage = file.mimetype.startsWith('image/');
    const isAudio = file.mimetype.startsWith('audio/') || file.originalname.match(/\.(mp3|wav|ogg|m4a|webm|aac|flac)$/i);

    if (isImage || isAudio) {
      cb(null, true);
    } else {
      cb(new Error(`Tipe berkas tidak didukung (${file.mimetype}). Hanya format gambar dan audio/suara yang diperbolehkan.`));
    }
  }
}).fields([
  { name: 'image', maxCount: 1 },
  { name: 'audio', maxCount: 1 },
  { name: 'file', maxCount: 1 }
]);
