import multer from 'multer';
import sharp from 'sharp';
import path from 'node:path';
import {uploadMenuImage} from '../utils/blob-storage.js';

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

// Vercel Blob upload path; the disk-based functions above remain for comparison.
const blobUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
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

// Image optimization for creating a thumbnail and limiting the size of the image (works identically to create Thumbnail)
const optimizeBlobImage = async (req, res, next) => {
  if (!req.file) return next();

  try {
    req.file.buffer = await sharp(req.file.buffer, {
      limitInputPixels: 40_000_000,
    })
      .rotate()
      .resize(1600, 1600, {fit: 'inside', withoutEnlargement: true}) // resize image size maybe???
      .webp({quality: 82})
      .toBuffer();
    req.file.mimetype = 'image/webp';
    return next();
  } catch (cause) {
    const error = new Error(
      'The uploaded file is not a valid or supported image.'
    );
    error.status = 400;
    error.cause = cause;
    return next(error);
  }
};

// A middleware that uploads an image that is stored in buffer to blob server storage
const uploadImageToBlob = async (req, res, next) => {
  if (!req.file) return next();

  try {
    req.blobImageUrl = await uploadMenuImage(req.file.buffer);
  } catch (error) {
    return next(error);
  }

  return next();
};

export {
  upload,
  createThumbnail,
  blobUpload,
  optimizeBlobImage,
  uploadImageToBlob,
};
