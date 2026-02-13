import { useState } from 'react';
import { X, CheckCircle, ArrowRight } from 'lucide-react';
import { ImageUpload } from './ImageUpload';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface PhotoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export default function PhotoUploadModal({ isOpen, onClose, onComplete }: PhotoUploadModalProps) {
  const { user } = useAuth();
  const [menuPhotoUrl, setMenuPhotoUrl] = useState<string>('');
  const [truckPhotoUrl, setTruckPhotoUrl] = useState<string>('');
  const [interiorPhotoUrl, setInteriorPhotoUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleComplete = async () => {
    if (!menuPhotoUrl && !truckPhotoUrl && !interiorPhotoUrl) {
      setError('Please upload at least one photo to continue');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const updates: Record<string, string> = {};

      if (menuPhotoUrl) updates.menu_photo_url = menuPhotoUrl;
      if (truckPhotoUrl) updates.truck_photo_url = truckPhotoUrl;
      if (interiorPhotoUrl) updates.interior_photo_url = interiorPhotoUrl;

      if (user?.id && Object.keys(updates).length > 0) {
        const { error: updateError } = await supabase
          .from('user_profiles')
          .update(updates)
          .eq('id', user.id);

        if (updateError) {
          console.error('Error updating profile:', updateError);
          setError('Failed to save photos. Please try again.');
          setLoading(false);
          return;
        }
      }

      onComplete();
    } catch (err) {
      console.error('Error saving photos:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const uploadCount = [menuPhotoUrl, truckPhotoUrl, interiorPhotoUrl].filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl border-2 border-[#00D9FF]/30 max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-b border-[#00D9FF]/20 p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">Upload Your Menu Photos</h2>
            <p className="text-gray-400 text-sm">
              {uploadCount === 0
                ? 'Upload at least one photo to continue'
                : uploadCount === 3
                ? 'All photos uploaded! Ready to continue'
                : `${uploadCount} of 3 photos uploaded`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition p-2 hover:bg-white/5 rounded-lg"
            aria-label="Close"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <div className="bg-gradient-to-br from-[#00FF88]/10 via-[#00D9FF]/10 to-[#FF006E]/5 rounded-xl p-6 border border-[#00FF88]/20">
            <h3 className="text-lg font-bold text-white mb-2">Why we need your photos</h3>
            <p className="text-gray-300 text-sm">
              Our AI analyzes your menu, truck setup, and operations to identify revenue opportunities, pricing gaps, and competitive advantages. The more photos you upload, the more accurate our recommendations.
            </p>
          </div>

          <div className="grid md:grid-cols-1 lg:grid-cols-3 gap-6">
            {user?.id && (
              <>
                <ImageUpload
                  onUploadComplete={(_, url) => setMenuPhotoUrl(url)}
                  label="Menu Board"
                  currentUrl={menuPhotoUrl}
                  icon="📋"
                  helpText="Photo of your menu with prices visible"
                  folder="menus"
                  userId={user.id}
                />

                <ImageUpload
                  onUploadComplete={(_, url) => setTruckPhotoUrl(url)}
                  label="Truck Exterior"
                  currentUrl={truckPhotoUrl}
                  icon="🚚"
                  helpText="Outside view of your food truck"
                  folder="trucks"
                  userId={user.id}
                />

                <ImageUpload
                  onUploadComplete={(_, url) => setInteriorPhotoUrl(url)}
                  label="Interior Setup"
                  currentUrl={interiorPhotoUrl}
                  icon="👨‍🍳"
                  helpText="Inside view of your kitchen setup"
                  folder="interiors"
                  userId={user.id}
                />
              </>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-4 pt-4">
            <button
              onClick={handleComplete}
              disabled={loading || uploadCount === 0}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-bold transition-all duration-300 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
            >
              {loading ? (
                <>
                  <div className="animate-spin h-5 w-5 border-2 border-black border-t-transparent rounded-full" />
                  <span>Saving...</span>
                </>
              ) : uploadCount === 3 ? (
                <>
                  <CheckCircle size={20} />
                  <span>Complete Upload</span>
                </>
              ) : (
                <>
                  <span>Continue with {uploadCount} {uploadCount === 1 ? 'Photo' : 'Photos'}</span>
                  <ArrowRight size={20} />
                </>
              )}
            </button>

            <button
              onClick={onClose}
              disabled={loading}
              className="px-6 py-4 text-gray-400 hover:text-white border border-gray-600 hover:border-[#00D9FF]/50 rounded-lg transition-all duration-300 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>

          <p className="text-center text-gray-500 text-sm">
            💡 Tip: You can drag & drop images or paste them (Ctrl/Cmd + V) directly into each box
          </p>
        </div>
      </div>
    </div>
  );
}
