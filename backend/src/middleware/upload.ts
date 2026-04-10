import multer from 'multer';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export class FileValidationError extends Error {
  code = 'FILE_VALIDATION';
  constructor(message: string) {
    super(message);
    this.name = 'FileValidationError';
  }
}

const storage = multer.memoryStorage();

export const uploadResume = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new FileValidationError('Only PDF and DOCX files are allowed'));
    }
  },
}).single('resume');
