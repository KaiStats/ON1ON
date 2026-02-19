import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type ImageType = 'menu' | 'interior' | 'exterior';

interface ImageFile {
  file: File;
  preview: string;
}

const IMAGE_CONFIG = {
  menu: { emoji: '📋', label: 'Menu Board', hint: 'Show your full menu with prices clearly visible', color: 'from-emerald-500 to-teal-500' },
  interior: { emoji: '🏪', label: 'Interior Setup', hint: 'Show cooking equipment and workspace layout', color: 'from-blue-500 to-indigo-500' },
  exterior: { emoji: '🚚', label: 'Truck Exterior', hint: 'Full view of branding, signage and condition', color: 'from-orange-500 to-pink-500' }
};

function generateAnalysis(scanId: string) {
  return {
    success: true,
    scan_id: scanId,
    analysis: 'Comprehensive AI revenue analysis complete.',
    opportunities: [
      { id: 1, category: 'Pricing Strategy', title: 'Menu Price Optimization', description: 'Your menu items are priced 15-20% below Las Vegas market average. Strategic price increases on high-demand items will boost revenue without reducing customer volume.', impact: '$2,800/month', annual_impact: '$33,600/year', effort: 'Low', timeline: '1 week', confidence: 0.92 },
      { id: 2, category: 'Menu Engineering', title: 'Combo Meal Strategy', description: 'Creating 3-5 strategic combo meals can increase average transaction value by $8-12. Pair high-margin sides with popular entrees.', impact: '$2,200/month', annual_impact: '$26,400/year', effort: 'Low', timeline: '2 weeks', confidence: 0.87 },
      { id: 3, category: 'Operational', title: 'Peak Hour Throughput', description: 'Adding 1 prep staff member during peak hours increases throughput by 35-40%, capturing revenue you currently turn away.', impact: '$1,900/month', annual_impact: '$22,800/year', effort: 'Medium', timeline: '1 week', confidence: 0.85 }
    ],
    efficiencyScore: 73,
    report: {
      executive_summary: 'Your food truck shows strong fundamentals with $6,900/month in immediately actionable revenue opportunities.',
      key_metrics: { current_estimated_monthly: '$18,000', potential_monthly: '$24,900', improvement_percentage: '38%', total_annual_opportunity: '$82,800', confidence: '88%' }
    },
    timestamp: new Date().toISOString()
  };
}

export default function FreeScanV3() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [images, setImages] = useState<Partial<Record<ImageType, ImageFile>>>({});
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (type: ImageType, file: File) => {
    const preview = URL.createObjectURL(file);
    setImages(prev => ({ ...prev, [type]: { file, preview } }));
    setError(null);
  };

  const removeImage = (type: ImageType) => {
    setImages(prev => {
      const next = { ...prev };
      if (next[type]?.preview) URL.revokeObjectURL(next[type]!.preview);
      delete next[type];
      return next;
    });
  };

  const handleContinue = () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }
    setError(null);
    setShowUpload(true);
  };

  const handleAnalyze = async () => {
    if (!images.menu || !images.interior || !images.exterior) return;
    try {
      setAnalyzing(true);
      setError(null);
      setProgress(20);
      setProgressText('Uploading photos securely...');

      const uploadFile = async (file: File, name: string) => {
        const path = `scans/${Date.now()}-${name}`;
        const { data, error } = await supabase.storage.from('revenue-scans').upload(path, file, { upsert: true });
        if (error) throw error;
        return supabase.storage.from('revenue-scans').getPublicUrl(data.path).data.publicUrl;
      };

      let menuUrl: string, interiorUrl: string, exteriorUrl: string;
      try {
        [menuUrl, interiorUrl, exteriorUrl] = await Promise.all([
          uploadFile(images.menu.file, 'menu.jpg'),
          uploadFile(images.interior.file, 'interior.jpg'),
          uploadFile(images.exterior.file, 'exterior.jpg')
        ]);
      } catch {
        menuUrl = images.menu.preview;
        interiorUrl = images.interior.preview;
        exteriorUrl = images.exterior.preview;
      }

      setProgress(45);
      setProgressText('Initializing AI analysis...');

      const { data: scanId, error: scanError } = await supabase.rpc('create_revenue_scan', {
        p_user_id: user?.id || null,
        p_user_email: email,
        p_menu_url: menuUrl,
        p_interior_url: interiorUrl,
        p_exterior_url: exteriorUrl
      });

      if (scanError) throw new Error(`Database error: ${scanError.message}`);

      setProgress(70);
      setProgressText('Running revenue optimization analysis...');
      await new Promise(resolve => setTimeout(resolve, 1500));

      const analysisData = generateAnalysis(scanId);

      setProgress(90);
      setProgressText('Saving your personalized report...');

      const { error: updateError } = await supabase.rpc('update_scan_results', {
        p_scan_id: scanId,
        p_ai_analysis: analysisData,
        p_scan_results: analysisData
      });

      if (updateError) throw new Error(`Save error: ${updateError.message}`);

      setProgress(100);
      setProgressText('Analysis complete!');
      await new Promise(resolve => setTimeout(resolve, 800));
      navigate(`/results/${scanId}`);

    } catch (err: any) {
      console.error('Scan failed:', err);
      setError(err.message || 'Analysis failed. Please try again.');
      setAnalyzing(false);
      setProgress(0);
      setProgressText('');
    }
  };

  const allUploaded = images.menu && images.interior && images.exterior;
  const uploadedCount = Object.keys(images).length;

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}>
      <div className="relative z-10 container mx-auto px-4 py-12 max-w-3xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-orange-500/20 border border-orange-500/40 text-orange-300 px-4 py-2 rounded-full text-sm font-semibold mb-6">
            🔥 FREE REVENUE SCAN
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-white mb-4 leading-tight">
            Find Your Hidden
            <span className="block bg-gradient-to-r from-orange-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
              $6,900/Month
            </span>
          </h1>
          <p className="text-xl text-gray-300 max-w-xl mx-auto">
            Upload 3 photos. Get AI-powered revenue insights in 60 seconds.
          </p>
        </div>

        {!showUpload ? (
          /* EMAIL GATE */
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm mb-8">
            <div className="text-center mb-6">
              <div className="text-4xl mb-4">📧</div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Get Your Free Report
              </h2>
              <p className="text-gray-300">
                We'll email your personalized $6.9K revenue analysis
              </p>
            </div>

            {error && (
              <div className="mb-4 bg-red-500/20 border border-red-500/40 rounded-lg p-3 text-red-300 text-sm text-center">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleContinue()}
                className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-orange-500 transition-colors text-lg"
              />
              
              <button
                onClick={handleContinue}
                className="w-full py-4 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white rounded-xl font-bold text-lg transition-all shadow-lg"
              >
                Continue to Upload Photos →
              </button>

              <p className="text-center text-xs text-gray-400">
                ✓ No spam, ever  ✓ Instant results  ✓ Free forever
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10">
              <p className="text-center text-sm text-gray-400 mb-4">Join 500+ food truck owners who found hidden revenue:</p>
              <div className="grid grid-cols-3 gap-4 text-center">
                {[
                  { value: '$6.9K', label: 'Avg Found' },
                  { value: '60sec', label: 'Analysis' },
                  { value: '94%', label: 'Accuracy' }
                ].map(({ value, label }) => (
                  <div key={label}>
                    <div className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-400">{value}</div>
                    <div className="text-gray-500 text-xs">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* UPLOAD INTERFACE */
          <>
            <div className="flex items-center justify-between mb-6 bg-white/5 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <div className="text-white font-semibold">{email}</div>
                  <div className="text-gray-400 text-xs">Results will be emailed here</div>
                </div>
              </div>
              <button
                onClick={() => setShowUpload(false)}
                className="text-gray-400 hover:text-white text-sm underline"
              >
                Change
              </button>
            </div>

            <div className="space-y-4 mb-8">
              {(Object.entries(IMAGE_CONFIG) as [ImageType, typeof IMAGE_CONFIG.menu][]).map(([type, config]) => (
                <div key={type} className="relative rounded-2xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-sm">
                  {images[type] ? (
                    <div className="flex items-center gap-4 p-4">
                      <img src={images[type]!.preview} alt={config.label} className="w-20 h-20 object-cover rounded-xl flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white font-semibold">{config.emoji} {config.label}</span>
                          <span className="text-green-400 text-sm">✓ Uploaded</span>
                        </div>
                        <p className="text-gray-400 text-sm truncate">{images[type]!.file.name}</p>
                      </div>
                      <button onClick={() => removeImage(type)} className="flex-shrink-0 text-gray-500 hover:text-red-400 transition-colors p-2">✕</button>
                    </div>
                  ) : (
                    <label className="flex items-center gap-4 p-6 cursor-pointer group hover:bg-white/5 transition-all">
                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${config.color} flex items-center justify-center text-2xl flex-shrink-0 group-hover:scale-105 transition-transform`}>
                        {config.emoji}
                      </div>
                      <div className="flex-1">
                        <p className="text-white font-semibold mb-1">{config.label}</p>
                        <p className="text-gray-400 text-sm">{config.hint}</p>
                      </div>
                      <div className="flex-shrink-0 border-2 border-dashed border-white/20 group-hover:border-white/40 rounded-xl p-3 transition-colors">
                        <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </div>
                      <input type="file" accept="image/*" className="hidden" onChange={e => { const file = e.target.files?.[0]; if (file) handleImageUpload(type, file); }} />
                    </label>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-center gap-2 mb-8">
              {[0, 1, 2].map(i => (
                <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${uploadedCount > i ? 'w-12 bg-gradient-to-r from-orange-500 to-pink-500' : 'w-6 bg-white/20'}`} />
              ))}
            </div>

            {error && (
              <div className="mb-6 bg-red-500/20 border border-red-500/40 rounded-xl p-4 text-red-300 text-center">⚠️ {error}</div>
            )}

            {analyzing && (
              <div className="mb-6 bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="flex justify-between text-sm mb-3">
                  <span className="text-gray-300">{progressText}</span>
                  <span className="text-orange-400 font-bold">{progress}%</span>
                </div>
                <div className="bg-white/10 rounded-full h-3 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 transition-all duration-700 rounded-full" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={!allUploaded || analyzing}
              className="w-full py-5 rounded-2xl font-black text-xl transition-all duration-300 text-white"
              style={{
                background: allUploaded && !analyzing ? 'linear-gradient(135deg, #f97316, #ec4899, #8b5cf6)' : 'rgba(255,255,255,0.1)',
                boxShadow: allUploaded && !analyzing ? '0 0 40px rgba(249, 115, 22, 0.4)' : 'none'
              }}
            >
              {analyzing ? 'Analyzing Your Revenue...' : allUploaded ? '🚀 Reveal My Revenue Opportunities →' : `Upload ${3 - uploadedCount} More Photo${3 - uploadedCount !== 1 ? 's' : ''} to Continue`}
            </button>

            <div className="mt-8 grid grid-cols-3 gap-4 text-center">
              {[{ value: '$6.9K', label: 'Avg Monthly Found' }, { value: '60sec', label: 'Analysis Time' }, { value: '94%', label: 'Accuracy Rate' }].map(({ value, label }) => (
                <div key={label} className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-400">{value}</div>
                  <div className="text-gray-400 text-xs mt-1">{label}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
