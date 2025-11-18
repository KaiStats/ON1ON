import { supabase } from './supabase';

interface UploadOptions {
  bucket?: 'images' | 'truck-photos';
  folder?: string;
  cacheControl?: string;
  upsert?: boolean;
}

export const uploadToSupabase = async (
  file: File,
  options: UploadOptions = {}
): Promise<string> => {
  const {
    bucket = 'images',
    folder = 'business-photos',
    cacheControl = '3600',
    upsert = false,
  } = options;

  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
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
