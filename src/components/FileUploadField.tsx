import { useState } from 'react';
import { Upload, X, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface FileUploadFieldProps {
  label: string;
  currentUrl?: string | null;
  onUploadComplete: (url: string) => void;
  accept?: string;
  bucket?: string;
  path?: string;
  maxSizeMB?: number;
}

export default function FileUploadField({
  label,
  currentUrl,
  onUploadComplete,
  accept = 'image/*',
  bucket = 'images',
  path = 'uploads',
  maxSizeMB = 5,
}: FileUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(currentUrl || null);
  const [dragActive, setDragActive] = useState(false);

  const validateFile = (file: File): string | null => {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return `File size must be less than ${maxSizeMB}MB`;
    }

    if (accept === 'image/*' && !file.type.startsWith('image/')) {
      return 'File must be an image';
    }

    return null;
  };

  const uploadFile = async (file: File) => {
    setUploading(true);
    setError(null);

    try {
      const validationError = validateFile(file);
      if (validationError) {
        throw new Error(validationError);
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${path}/${fileName}`;

      const { data, error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(data.path);

      setPreview(publicUrl);
      onUploadComplete(publicUrl);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err instanceof Error ? err.message : 'Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadFile(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      uploadFile(file);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    setError(null);
    onUploadComplete('');
  };

  return (
    <div className="mb-6">
      <label className="block text-gray-300 font-semibold mb-2">{label}</label>

      {preview ? (
        <div className="relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-4 border border-[#00D9FF]/30">
          <div className="flex items-center gap-4">
            <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-[#0a0a0a] flex-shrink-0">
              <img
                src={preview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle size={16} className="text-[#00FF88]" />
                <span className="text-white font-semibold">File uploaded</span>
              </div>
              <p className="text-gray-400 text-sm">Image ready to use</p>
            </div>
            <button
              onClick={handleRemove}
              className="text-[#FF006E] hover:text-[#FF6B35] transition-colors p-2"
              title="Remove file"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-8 border-2 border-dashed transition-all duration-300 ${
            dragActive
              ? 'border-[#00FF88] bg-[#00FF88]/5'
              : uploading
              ? 'border-[#00D9FF]'
              : error
              ? 'border-[#FF006E]'
              : 'border-[#00D9FF]/30 hover:border-[#00FF88]/50'
          }`}
        >
          <input
            type="file"
            accept={accept}
            onChange={handleFileSelect}
            disabled={uploading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          />

          <div className="text-center">
            {uploading ? (
              <>
                <Loader2
                  className="w-12 h-12 text-[#00D9FF] mx-auto mb-4 animate-spin"
                />
                <p className="text-white font-semibold mb-1">Uploading...</p>
                <p className="text-gray-400 text-sm">Please wait</p>
              </>
            ) : error ? (
              <>
                <AlertCircle
                  className="w-12 h-12 text-[#FF006E] mx-auto mb-4"
                />
                <p className="text-[#FF006E] font-semibold mb-1">Upload failed</p>
                <p className="text-gray-400 text-sm">{error}</p>
              </>
            ) : (
              <>
                <div className="relative inline-block mb-4">
                  <div className="absolute inset-0 bg-[#00D9FF] rounded-full blur-xl opacity-20"></div>
                  <div className="relative bg-gradient-to-br from-[#00D9FF] to-[#00FF88] p-4 rounded-full">
                    <Upload className="w-8 h-8 text-black" />
                  </div>
                </div>
                <p className="text-white font-semibold mb-1">
                  Drop your file here or click to browse
                </p>
                <p className="text-gray-400 text-sm">
                  {accept === 'image/*' ? 'Supports: JPG, PNG, GIF' : 'Select a file'} (max {maxSizeMB}MB)
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {error && !uploading && (
        <button
          onClick={() => setError(null)}
          className="mt-2 text-[#00D9FF] hover:text-[#00FF88] text-sm transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  );
}
