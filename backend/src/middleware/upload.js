const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Allowed file types per content type
const ALLOWED_TYPES = {
  image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
  pdf: ['application/pdf'],
  video: ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'],
  blog: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'], // blog cover image
};

// Max file sizes
const MAX_SIZES = {
  image: 10 * 1024 * 1024,   // 10 MB
  pdf: 25 * 1024 * 1024,     // 25 MB
  video: 100 * 1024 * 1024,  // 100 MB
  blog: 10 * 1024 * 1024,    // 10 MB (cover image)
};

// Storage configuration — saves to /uploads with unique filenames
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `${uuidv4()}${ext}`;
    cb(null, uniqueName);
  },
});

// File filter — validates mime type based on content type
const fileFilter = (req, file, cb) => {
  const contentType = req.body.type || req.query.type;

  if (!contentType) {
    return cb(new Error('Content type is required to validate file upload'), false);
  }

  const allowed = ALLOWED_TYPES[contentType];
  if (!allowed) {
    return cb(new Error(`Invalid content type: ${contentType}`), false);
  }

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Invalid file type for ${contentType}. Allowed: ${allowed.join(', ')}`
      ),
      false
    );
  }
};

// Create multer instance
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // Global max 100MB; per-type checked in controller
  },
});

// Middleware: single file upload with field name "file"
const uploadSingle = upload.single('file');

// Wrapper to handle multer errors gracefully
const handleUpload = (req, res, next) => {
  uploadSingle(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File too large. Max size depends on content type.',
        });
      }
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`,
      });
    }
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }
    next();
  });
};

module.exports = { handleUpload, ALLOWED_TYPES, MAX_SIZES };
