import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2 } from 'lucide-react';

interface ImageUploadProps {
  onUploadComplete: (file: File, url: string) => void;
  label: string;
  currentUrl?: string;
  icon?: string;
  helpText?: string;
  folder: string;
  userId: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  onUploadComplete,
  label,
  currentUrl,
  icon = '📷',
  helpText = 'Click to upload or paste image',
  folder,
  userId
}) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentUrl || null);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const uploadImage = async (fileToUpload: File) => {
    try {
      setUploading(true);
      setError(null);

      if (!fileToUpload.type.startsWith('image/')) {
        throw new Error('Please upload an image file');
      }

      if (fileToUpload.size > 10 * 1024 * 1024) {
        throw new Error('Image must be less than 10MB');
      }

      const fileExt = fileToUpload.name.split('.').pop();
      const fileName = `${userId}/${folder}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(fileName, fileToUpload, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(fileName);

      setPreview(publicUrl);
      setFile(fileToUpload);
      onUploadComplete(fileToUpload, publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);

      uploadImage(selectedFile);
    }
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const pastedFile = items[i].getAsFile();
        if (pastedFile) {
          e.preventDefault();
          const reader = new FileReader();
          reader.onloadend = () => {
            setPreview(reader.result as string);
          };
          reader.readAsDataURL(pastedFile);
          await uploadImage(pastedFile);
        }
      }
    }
  };

  const handleRemove = () => {
    setPreview(null);
    setFile(null);
    setError(null);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">{icon}</span>
        <h3 className="font-bold text-gray-900">{label}</h3>
      </div>

      <div
        className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-all min-h-[200px] flex flex-col justify-center ${
          uploading
            ? 'border-blue-400 bg-blue-50'
            : preview
            ? 'border-green-400 bg-green-50'
            : error
            ? 'border-red-400 bg-red-50'
            : 'border-gray-300 hover:border-[#FF6B35] hover:bg-orange-50'
        }`}
        onPaste={handlePaste}
      >
        {preview ? (
          <div className="space-y-3">
            <img
              src={preview}
              alt={label}
              className="w-full h-40 object-cover rounded-lg"
            />
            <div className="flex items-center justify-center gap-2 text-green-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="font-semibold">Uploaded!</span>
            </div>
            {file && (
              <div className="text-xs text-gray-600">
                <div className="font-medium truncate">{file.name}</div>
                <div className="text-gray-500">{formatFileSize(file.size)}</div>
              </div>
            )}
            <button
              onClick={handleRemove}
              className="text-sm text-[#FF6B35] hover:underline font-semibold"
              disabled={uploading}
            >
              Change Photo
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center cursor-pointer">
            <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span className="text-gray-600 mb-2">
              Drag & drop or{' '}
              <span className="text-[#FF6B35] font-semibold">click to upload</span>
            </span>
            <span className="text-xs text-gray-500 mb-2">
              PNG, JPG, HEIC up to 10MB
            </span>
            <span className="text-xs text-gray-400">
              💡 Tip: You can also paste images (Ctrl/Cmd + V)
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/jpg,image/heic"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
              disabled={uploading}
            />
          </label>
        )}

        {uploading && (
          <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center rounded-lg">
            <div className="flex flex-col items-center">
              <Loader2 className="animate-spin text-[#FF6B35]" size={48} />
              <span className="mt-2 text-sm font-semibold text-gray-700">Uploading...</span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
          {error}
        </div>
      )}

      <p className="text-sm text-gray-500 mt-3">{helpText}</p>
    </div>
  );
};
