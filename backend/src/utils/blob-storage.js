import {randomUUID} from 'node:crypto';
import {del, put} from '@vercel/blob';

const BLOB_HOST_SUFFIX = '.public.blob.vercel-storage.com';

/**
 * Read `BLOB_READ_WRITE_TOKEN` from the environment.
 * @returns {string}
 * @throws {Error} 500-style error when the token is missing
 */
const getBlobToken = () => {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    const error = new Error(
      'BLOB_READ_WRITE_TOKEN is not configured on the backend.'
    );
    error.status = 500;
    throw error;
  }
  return token;
};

/**
 * Whether a URL points at public Vercel Blob storage.
 * @param {unknown} value
 * @returns {boolean}
 */
const isVercelBlobUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname.endsWith(BLOB_HOST_SUFFIX);
  } catch {
    return false;
  }
};

/**
 * Upload a WebP image buffer to Vercel Blob and return the public URL.
 * @param {Buffer} buffer Optimized image bytes
 * @returns {Promise<string>} Public blob URL
 */
const uploadMenuImage = async (buffer) => {
  const {url} = await put(`menu/${randomUUID()}.webp`, buffer, {
    access: 'public',
    contentType: 'image/webp',
    token: getBlobToken(),
  });
  return url;
};

/**
 * Delete a menu image from Vercel Blob when the URL is a blob URL; no-op otherwise.
 * @param {string|null|undefined} url
 * @returns {Promise<void>}
 */
const deleteMenuImage = async (url) => {
  if (!isVercelBlobUrl(url)) return;
  await del(url, {token: getBlobToken()});
};

export {deleteMenuImage, uploadMenuImage};
