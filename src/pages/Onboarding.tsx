import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Truck, Upload, Loader2, CheckCircle, ArrowRight, DollarSign } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

type Step = 'photos' | 'revenue' | 'complete';

const PAIN_POINTS = [
  'Not sure if my prices are right',
  'Hard to find good events',
  "Don't know where to park",
  'Managing inventory and costs',
  'Slow days hurt my revenue',
  'Permit and licensing issues',
  'Marketing and finding customers',
];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<Step>('photos');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user, profile } = useAuth();

  const [truckPhoto, setTruckPhoto] = useState<File | null>(null);
  const [menuPhoto, setMenuPhoto] = useState<File | null>(null);
  const [interiorPhoto, setInteriorPhoto] = useState<File | null>(null);
  const [truckPhotoPreview, setTruckPhotoPreview] = useState<string>('');
  const [menuPhotoPreview, setMenuPhotoPreview] = useState<string>('');
  const [interiorPhotoPreview, setInteriorPhotoPreview] = useState<string>('');

  const [monthlyRevenue, setMonthlyRevenue] = useState<number>(5000);
  const [painPoint, setPainPoint] = useState<string>('');

  const handleFileChange = (
    file: File | null,
    setFile: (file: File | null) => void,
    setPreview: (url: string) => void
  ) => {
    if (file) {
      setFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadPhoto = async (file: File, path: string): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user?.id}-${path}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        return null;
      }

      const { data } = supabase.storage.from('images').getPublicUrl(filePath);
      return data.publicUrl;
    } catch (err) {
      console.error('Error uploading file:', err);
      return null;
    }
  };

  const handlePhotosNext = async () => {
    if (!truckPhoto && !menuPhoto && !interiorPhoto) {
      setError('Please upload at least one photo to continue');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const urls: Record<string, string> = {};

      if (truckPhoto) {
        const url = await uploadPhoto(truckPhoto, 'truck');
        if (url) urls.truck_photo_url = url;
      }

      if (menuPhoto) {
        const url = await uploadPhoto(menuPhoto, 'menu');
        if (url) urls.menu_photo_url = url;
      }

      if (interiorPhoto) {
        const url = await uploadPhoto(interiorPhoto, 'interior');
        if (url) urls.interior_photo_url = url;
      }

      if (user?.id && Object.keys(urls).length > 0) {
        const { error: updateError } = await supabase
          .from('user_profiles')
          .update(urls as any)
          .eq('id', user.id);

        if (updateError) {
          console.error('Error updating profile:', updateError);
          setError('Failed to save photos. Please try again.');
          setLoading(false);
          return;
        }
      }

      setStep('revenue');
    } catch (err) {
      console.error('Error in photo upload:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    if (!painPoint) {
      setError('Please select your biggest challenge');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (user?.id) {
        const { error: updateError } = await supabase
          .from('user_profiles')
          .update({
            monthly_revenue: monthlyRevenue,
            pain_point: painPoint,
          } as any)
          .eq('id', user.id);

        if (updateError) {
          console.error('Error updating profile:', updateError);
          setError('Failed to save information. Please try again.');
          setLoading(false);
          return;
        }
      }

      setStep('complete');
      setTimeout(() => {
        onComplete();
      }, 2000);
    } catch (err) {
      console.error('Error completing onboarding:', err);
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  if (step === 'complete') {
    return (
      <div className="min-h-screen bg-vegas-gradient flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <CheckCircle className="w-20 h-20 text-vegas-neon-green animate-pulse" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">You're All Set!</h1>
            <p className="text-gray-400 text-lg">
              Welcome to ON1ON.Live, {profile?.truck_name}
            </p>
          </div>

          <div className="bg-vegas-dark-deep rounded-2xl shadow-2xl p-8 border border-vegas-neon-green/30">
            <div className="text-center">
              <p className="text-gray-300 mb-4">Taking you to your dashboard...</p>
              <Loader2 className="animate-spin text-vegas-neon-green mx-auto" size={32} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-vegas-gradient flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Truck className="w-12 h-12 text-vegas-neon-cyan" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Let's Set Up Your Profile
          </h1>
          <p className="text-gray-400">
            {step === 'photos'
              ? 'Step 1 of 2: Upload photos of your truck'
              : 'Step 2 of 2: Tell us about your business'}
          </p>
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-2">
            <div className={`flex-1 h-2 rounded-full ${step === 'photos' || step === 'revenue' ? 'bg-vegas-neon-green' : 'bg-gray-700'}`}></div>
            <div className={`flex-1 h-2 rounded-full ${step === 'revenue' ? 'bg-vegas-neon-green' : 'bg-gray-700'}`}></div>
          </div>
        </div>

        <div className="bg-vegas-dark-deep rounded-2xl shadow-2xl p-8 border border-vegas-neon-cyan/20">
          {error && (
            <div className="mb-6 bg-red-500/10 border border-red-500/50 rounded-lg p-4">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {step === 'photos' && (
            <div className="space-y-6">
              <p className="text-gray-300 text-center mb-8">
                Photos help our AI analyze your setup and provide better recommendations. Upload at least one photo to continue.
              </p>

              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Truck Photo
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e.target.files?.[0] || null, setTruckPhoto, setTruckPhotoPreview)}
                      className="hidden"
                      id="truck-photo"
                    />
                    <label
                      htmlFor="truck-photo"
                      className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-vegas-neon-cyan transition bg-vegas-dark"
                    >
                      {truckPhotoPreview ? (
                        <img src={truckPhotoPreview} alt="Truck" className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <>
                          <Upload className="w-8 h-8 text-gray-500 mb-2" />
                          <p className="text-sm text-gray-500">Click to upload</p>
                        </>
                      )}
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Menu Photo
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e.target.files?.[0] || null, setMenuPhoto, setMenuPhotoPreview)}
                      className="hidden"
                      id="menu-photo"
                    />
                    <label
                      htmlFor="menu-photo"
                      className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-vegas-neon-cyan transition bg-vegas-dark"
                    >
                      {menuPhotoPreview ? (
                        <img src={menuPhotoPreview} alt="Menu" className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <>
                          <Upload className="w-8 h-8 text-gray-500 mb-2" />
                          <p className="text-sm text-gray-500">Click to upload</p>
                        </>
                      )}
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Interior Photo
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e.target.files?.[0] || null, setInteriorPhoto, setInteriorPhotoPreview)}
                      className="hidden"
                      id="interior-photo"
                    />
                    <label
                      htmlFor="interior-photo"
                      className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-vegas-neon-cyan transition bg-vegas-dark"
                    >
                      {interiorPhotoPreview ? (
                        <img src={interiorPhotoPreview} alt="Interior" className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <>
                          <Upload className="w-8 h-8 text-gray-500 mb-2" />
                          <p className="text-sm text-gray-500">Click to upload</p>
                        </>
                      )}
                    </label>
                  </div>
                </div>
              </div>

              <button
                onClick={handlePhotosNext}
                disabled={loading}
                className="w-full bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan text-black font-bold py-4 px-6 rounded-lg shadow-neon-green hover:shadow-neon-cyan transition hover:scale-105 transform disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <span>Continue</span>
                    <ArrowRight size={20} />
                  </>
                )}
              </button>

              <button
                onClick={onComplete}
                className="w-full text-gray-400 hover:text-white transition text-sm"
              >
                Skip for now
              </button>
            </div>
          )}

          {step === 'revenue' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-4">
                  <DollarSign className="inline w-5 h-5 mr-2" />
                  What's your approximate monthly revenue?
                </label>
                <div className="space-y-4">
                  <input
                    type="range"
                    min="0"
                    max="50000"
                    step="500"
                    value={monthlyRevenue}
                    onChange={(e) => setMonthlyRevenue(Number(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-vegas-neon-green"
                  />
                  <div className="text-center">
                    <p className="text-3xl font-bold text-vegas-neon-green">
                      ${monthlyRevenue.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-400 mt-1">per month</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  What's your biggest challenge?
                </label>
                <div className="space-y-2">
                  {PAIN_POINTS.map((point) => (
                    <button
                      key={point}
                      onClick={() => setPainPoint(point)}
                      className={`w-full text-left px-4 py-3 rounded-lg border-2 transition ${
                        painPoint === point
                          ? 'border-vegas-neon-green bg-vegas-neon-green/10 text-white'
                          : 'border-gray-600 bg-vegas-dark text-gray-300 hover:border-vegas-neon-cyan'
                      }`}
                    >
                      {point}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleComplete}
                disabled={loading}
                className="w-full bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan text-black font-bold py-4 px-6 rounded-lg shadow-neon-green hover:shadow-neon-cyan transition hover:scale-105 transform disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Completing Setup...</span>
                  </>
                ) : (
                  <>
                    <span>Complete Setup</span>
                    <CheckCircle size={20} />
                  </>
                )}
              </button>

              <button
                onClick={onComplete}
                className="w-full text-gray-400 hover:text-white transition text-sm"
              >
                Skip for now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
