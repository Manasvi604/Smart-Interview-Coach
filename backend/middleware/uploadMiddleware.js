// ═══════════════════════════════════════════════════════════════════
//  middleware/uploadMiddleware.js — Multer file upload config
//
//  Handles resume uploads (PDF / DOC / DOCX) with:
//    • Disk storage to /uploads/<userId>/
//    • File type validation (MIME + extension double-check)
//    • Configurable size limit from MAX_FILE_SIZE_MB env var
// ═══════════════════════════════════════════════════════════════════

const multer = require('multer');
const path   = require('path');
const fs     = require('fs');
const { AppError } = require('./errorHandler');

// ── Allowed MIME types and their extensions ───────────────────────
const ALLOWED = {
  'application/pdf':  ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
};

// ── Disk storage engine ───────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Store under uploads/<userId>/ so files are namespaced per user
    const userId  = req.user?.id || 'anonymous';
    const destDir = path.join(
      __dirname, '..', process.env.UPLOAD_DIR || 'uploads', userId
    );

    // Create the directory if it doesn't exist
    fs.mkdirSync(destDir, { recursive: true });
    cb(null, destDir);
  },

  filename: (req, file, cb) => {
    // Pattern: resume-<timestamp>-<originalname>
    // Sanitise the original name to remove special characters
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `resume-${Date.now()}-${safe}`);
  },
});

// ── File type filter ──────────────────────────────────────────────
const fileFilter = (req, file, cb) => {
  const allowedMimes = Object.keys(ALLOWED);
  const allowedExts  = Object.values(ALLOWED).flat();
  const ext          = path.extname(file.originalname).toLowerCase();

  const mimeOk = allowedMimes.includes(file.mimetype);
  const extOk  = allowedExts.includes(ext);

  if (mimeOk && extOk) {
    return cb(null, true);
  }

  cb(
    new AppError(
      `Invalid file type. Only PDF, DOC, and DOCX files are accepted. Got: "${ext || file.mimetype}"`,
      400
    ),
    false
  );
};

// ── Size limit ────────────────────────────────────────────────────
const MAX_MB   = parseInt(process.env.MAX_FILE_SIZE_MB, 10) || 10;
const MAX_SIZE = MAX_MB * 1024 * 1024;   // convert to bytes

// ── Export configured multer instance ────────────────────────────
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_SIZE },
});

// ── Named middlewares for route use ──────────────────────────────
//    upload.resumeFile   → expects a single file in field "resume"
//    upload.any          → use sparingly, only if needed
const resumeUpload = upload.single('resume');

module.exports = { upload, resumeUpload };