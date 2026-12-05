import multer from 'multer';
import sharp from 'sharp';
import path from 'node:path';

// Multer middleware for storage path and save data
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // TO BE CHANGED to external storage because of limited allowed space on Azure disk
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `sushi-${uniqueSuffix}${ext}`);
  },
});

// Multer middleware for uploading with limit of 10MB
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      const error = new Error('Only image files are allowed!');
      error.status = 400;
      cb(error, false);
    }
  },
});

// Multer middleware that creates a thumbnail, reshapes the image
const createThumbnail = async (req, res, next) => {
  if (!req.file) {
    return next();
  }

  try {
    const filePath = req.file.path;
    const thumbnailPath = `${filePath}_thumb.png`;

    await sharp(filePath)
      .resize(300, 300, {fit: 'cover'})
      .png()
      .toFile(thumbnailPath);

    next();
  } catch (error) {
    next(error);
  }
};

export {upload, createThumbnail};
