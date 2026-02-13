import { supabase } from './supabase';
import { generateSecureFilename } from './security';

interface UploadOptions {
  bucket?: 'images' | 'truck-photos';
  folder?: string;
  cacheControl?: string;
  upsert?: boolean;
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_FILE_SIZE = 10 * 1024 * 1024;

function validateFile(file: File): void {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error(`File type not allowed. Allowed types: JPEG, PNG, WebP, GIF`);
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File too large. Maximum size: ${MAX_FILE_SIZE / 1024 / 1024}MB`);
  }

  if (file.size === 0) {
    throw new Error('File is empty');
  }
}

export const uploadToSupabase = async (
  file: File,
  options: UploadOptions = {}
): Promise<string> => {
  validateFile(file);

  const {
    bucket = 'images',
    folder = 'business-photos',
    cacheControl = '3600',
    upsert = false,
  } = options;

  const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${generateSecureFilename()}.${fileExt}`;
  const filePath = folder ? `${folder}/${fileName}` : fileName;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl,
      upsert,
    });

  if (error) {
    console.error('Upload error:', error);
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(filePath);

  return publicUrl;
};

export const uploadMultipleToSupabase = async (
  files: File[],
  options: UploadOptions = {}
): Promise<string[]> => {
  const uploadPromises = files.map((file) => uploadToSupabase(file, options));
  return Promise.all(uploadPromises);
};

export const deleteFromSupabase = async (
  filePath: string,
  bucket: 'images' | 'truck-photos' = 'images'
): Promise<void> => {
  const { error } = await supabase.storage.from(bucket).remove([filePath]);

  if (error) {
    console.error('Delete error:', error);
    throw new Error(`Delete failed: ${error.message}`);
  }
};

export const getPublicUrl = (
  filePath: string,
  bucket: 'images' | 'truck-photos' = 'images'
): string => {
  const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return publicUrl;
};
