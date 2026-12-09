import multer from 'multer';
import sharp from 'sharp';
import path from 'node:path';
import {uploadMenuImage} from '../utils/blob-storage.js';

/** Disk storage for the legacy local upload path (Azure disk is limited). */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `sushi-${uniqueSuffix}${ext}`);
  },
});

/**
 * Multer instance that stores images on local disk (max 10 MB, images only).
 * @type {import('multer').Multer}
 */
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

/**
 * Create a 300×300 PNG thumbnail next to a disk-uploaded file.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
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

/**
 * Multer instance that keeps the upload in memory for Vercel Blob (max 10 MB).
 * @type {import('multer').Multer}
 */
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

/**
 * Optimize an in-memory upload to WebP (max 1600px) before Blob upload.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
const optimizeBlobImage = async (req, res, next) => {
  if (!req.file) return next();

  try {
    req.file.buffer = await sharp(req.file.buffer, {
      limitInputPixels: 40_000_000,
    })
      .rotate()
      .resize(1600, 1600, {fit: 'inside', withoutEnlargement: true})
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

/**
 * Upload `req.file.buffer` to Vercel Blob and set `req.blobImageUrl`.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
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
