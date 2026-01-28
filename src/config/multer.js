import multer from 'multer';

const storage = multer.memoryStorage();
const limits  = { fileSize: 10 * 1024 * 1024 };

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg", "image/png", "image/gif",
    "image/webp", "video/mp4", "video/mpeg",
    "application/pdf",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only images, videos, and PDFs are allowed"), false);
  }
}

const upload = multer({ storage, limits, fileFilter });

export default upload;
