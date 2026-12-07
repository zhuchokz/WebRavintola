import {randomUUID} from 'node:crypto';
import {del, put} from '@vercel/blob';

// The vercel's blob storage host
const BLOB_HOST_SUFFIX = '.public.blob.vercel-storage.com';

// Gets the blob token of Vercel from environmental variables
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

// Checks if vercel link is valid, else it returns false
const isVercelBlobUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname.endsWith(BLOB_HOST_SUFFIX);
  } catch {
    return false;
  }
};

// Function to upload an image to storage and returns a url of the image
const uploadMenuImage = async (buffer) => {
  const {url} = await put(`menu/${randomUUID()}.webp`, buffer, {
    access: 'public',
    contentType: 'image/webp',
    token: getBlobToken(),
  });
  return url;
};

// Deletes the image from Vercel Blob Storage
const deleteMenuImage = async (url) => {
  if (!isVercelBlobUrl(url)) return;
  await del(url, {token: getBlobToken()});
};

export {deleteMenuImage, uploadMenuImage};
