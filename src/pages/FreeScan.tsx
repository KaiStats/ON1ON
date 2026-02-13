import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImageUpload } from '../components/ImageUpload';
import {
  Camera,
  Sparkles,
  TrendingUp,
  Loader2,
  Mail,
  CheckCircle,
  DollarSign,
  AlertCircle,
  Download,
  ArrowRight
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { withAITimeout, AITimeoutError } from '../lib/aiTimeout';
import { requireSupabaseEnv, validateSupabaseEnv } from '../lib/envValidation';

interface UploadedImage {
  file: File;
  url: string;
}

interface FreeScanReport {
  reportText: string;
  sections: {
    menuItems: string[];
    pricing: string;
    location: string;
    opportunity: string;
  };
  tokenUsage: number;
  model: string;
}

export default function FreeScan() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [emailValid, setEmailValid] = useState(false);
  const [menuImage, setMenuImage] = useState<UploadedImage | null>(null);
  const [interiorImage, setInteriorImage] = useState<UploadedImage | null>(null);
  const [exteriorImage, setExteriorImage] = useState<UploadedImage | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<FreeScanReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const allImagesUploaded = menuImage && interiorImage && exteriorImage;

  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(value);
    setEmailValid(isValid);
    return isValid;
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    validateEmail(value);
  };

  const handleAnalyze = async () => {
    if (!allImagesUploaded || !emailValid) return;

    try {
      setAnalyzing(true);
      setError(null);

      console.log('🔍 Starting free scan:', {
        email: email.toLowerCase().trim(),
        imageCount: 3,
        timestamp: new Date().toISOString(),
      });

      // Upload images to Supabase storage first
      const uploadedUrls = await Promise.all([
        uploadToSupabase(menuImage!.file, 'menu'),
        uploadToSupabase(interiorImage!.file, 'interior'),
        uploadToSupabase(exteriorImage!.file, 'exterior'),
      ]);

      console.log('✅ Images uploaded:', uploadedUrls);

      // Validate environment variables
      const { supabaseUrl, anonKey } = requireSupabaseEnv();

      const functionUrl = `${supabaseUrl}/functions/v1/ai-free-scan`;
      console.log('📡 Calling edge function:', functionUrl);

      let response;
      try {
        const requestBody = {
          email: email.toLowerCase().trim(),
          photos: [
            { url: uploadedUrls[0], type: 'menu' },
            { url: uploadedUrls[1], type: 'interior' },
            { url: uploadedUrls[2], type: 'exterior' },
          ],
        };

        console.log('📦 Sending request to edge function with body:', {
          email: requestBody.email,
          photoCount: requestBody.photos.length,
        });

        response = await fetch(functionUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${anonKey}`,
            'X-Client-Info': 'supabase-js/2.57.4',
            'Apikey': anonKey,
          },
          body: JSON.stringify(requestBody),
        });
      } catch (fetchError: any) {
        console.error('❌ Network fetch failed:', {
          message: fetchError.message,
          name: fetchError.name,
          stack: fetchError.stack,
        });

        // Check if it's a CORS or network error
        if (fetchError.message?.includes('CORS') || fetchError.message?.includes('NetworkError')) {
          throw new Error('Unable to connect to analysis service. This might be a temporary network issue. Please try again in a moment.');
        } else if (fetchError.message?.includes('Failed to fetch')) {
          throw new Error('Network connection failed. Please check your internet connection and try again.');
        } else {
          throw new Error(`Failed to send request to analysis service: ${fetchError.message}. Please try again.`);
        }
      }

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = { error: response.statusText };
        }

        console.error('❌ Free scan edge function error:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData,
          url: response.url,
        });

        if (response.status === 400) {
          throw new Error(errorData.error || 'Please check your email and photos are valid');
        } else if (response.status === 401 || response.status === 403) {
          throw new Error('Authentication error. Please refresh the page and try again.');
        } else if (response.status === 405) {
          throw new Error('Invalid request method');
        } else if (response.status >= 500) {
          throw new Error('Analysis service is temporarily unavailable. Please try again in a few moments.');
        } else {
          throw new Error(errorData.error || `Analysis failed: Server responded with ${response.status}`);
        }
      }

      const data = await response.json();

      if (!data.success) {
        console.error('❌ Free scan returned failure:', data);
        throw new Error(data.error || 'Analysis failed');
      }

      console.log('✅ Free scan successful:', {
        email: email.toLowerCase().trim(),
        reportSections: Object.keys(data.analysis.sections || {}),
      });

      // Save to database for tracking
      const { data: insertedRecord, error: insertError } = await supabase
        .from('free_scans')
        .insert({
          email: email.toLowerCase().trim(),
          menu_image_url: uploadedUrls[0],
          interior_image_url: uploadedUrls[1],
          exterior_image_url: uploadedUrls[2],
          report_data: data.analysis,
          created_at: new Date().toISOString(),
        })
        .select();

      if (insertError || !insertedRecord || insertedRecord.length === 0) {
        console.error('❌ Database insert failed:', insertError);
        throw new Error('Failed to save results to database');
      }

      const scanId = insertedRecord[0].id;
      console.log('✅ Results saved with ID:', scanId);

      // Navigate to results page
      navigate(`/results/${scanId}`);
    } catch (err: any) {
      console.error('💥 Free scan error:', {
        error: err,
        message: err.message,
        stack: err.stack,
        isTimeout: err instanceof AITimeoutError,
      });

      if (err instanceof AITimeoutError) {
        setError('Analysis is taking longer than expected. Please try again in a moment or contact support.');
      } else {
        setError(err.message || 'Failed to analyze. Please try again.');
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const uploadToSupabase = async (file: File, type: string): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `free-scans/${email.toLowerCase().trim()}/${type}-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('images')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw new Error(`Failed to upload ${type} image: ${uploadError.message}`);
    }

    const { data: { publicUrl } } = supabase.storage
      .from('images')
      .getPublicUrl(fileName);

    return publicUrl;
  };

  const handlePrint = () => {
    window.print();
  };

  if (report) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Success Header */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 print:shadow-none">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-emerald-600" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-center text-gray-900 mb-2">
              Free Scan Complete!
            </h1>
            <p className="text-center text-gray-600 mb-4">
              Your quick revenue analysis for <span className="font-semibold text-blue-600">{email}</span>
            </p>
            <div className="flex justify-center gap-4 print:hidden">
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download className="w-5 h-5" />
                Print Report
              </button>
              <button
                onClick={() => navigate('/signup')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-colors"
              >
                Get Full Analysis
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Report Content */}
          <div className="bg-white rounded-2xl shadow-xl p-8 print:shadow-none">
            <div className="border-b border-gray-200 pb-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Quick Revenue Analysis</h2>
              <p className="text-sm text-gray-500">Generated on {new Date().toLocaleDateString()}</p>
            </div>

            {/* Menu Items Section */}
            {report.sections.menuItems.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                  Menu Items Detected
                </h3>
                <ul className="space-y-2">
                  {report.sections.menuItems.map((item, idx) => (
                    <li key={idx} className="text-gray-700 pl-4">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Pricing Section */}
            {report.sections.pricing && (
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                  Current Pricing
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  {report.sections.pricing}
                </p>
              </div>
            )}

            {/* Location Section */}
            {report.sections.location && (
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Camera className="w-6 h-6 text-purple-600" />
                  Location Assessment
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  {report.sections.location}
                </p>
              </div>
            )}

            {/* Opportunity Section */}
            {report.sections.opportunity && (
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 mb-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-purple-600" />
                  Top Revenue Opportunity
                </h3>
                <p className="text-gray-700 leading-relaxed font-medium">
                  {report.sections.opportunity}
                </p>
              </div>
            )}

            {/* Full Report */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Full Analysis</h3>
              <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                {report.reportText}
              </div>
            </div>

            {/* Upgrade CTA */}
            <div className="mt-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-6 text-white print:hidden">
              <h3 className="text-xl font-bold mb-2">Want the Full Analysis?</h3>
              <p className="mb-4 opacity-90">
                Get detailed revenue projections, competitor analysis, compliance insights, and actionable recommendations with a Premium account.
              </p>
              <button
                onClick={() => window.location.href = '/signup'}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-purple-600 rounded-lg hover:bg-gray-100 transition-colors font-semibold"
              >
                Upgrade to Premium
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            {/* Metadata */}
            <div className="mt-6 pt-6 border-t border-gray-200 text-xs text-gray-500 print:block hidden">
              <p>Analysis powered by ON1ON.Live AI</p>
              <p>Model: {report.model} | Tokens: {report.tokenUsage}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Free Revenue Scan
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Get instant insights into your food business revenue opportunities. Just enter your email and upload 3 photos.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium">
            <CheckCircle className="w-4 h-4" />
            100% Free • No Credit Card • Instant Results
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Configuration Status - Development Only */}
          {import.meta.env.MODE === 'development' && (() => {
            const envStatus = validateSupabaseEnv();
            return (
              <div className={`mb-6 p-4 rounded-lg border ${
                envStatus.isValid
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="text-sm font-medium mb-2 flex items-center gap-2">
                  {envStatus.isValid ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-green-700">Configuration Valid</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-red-600" />
                      <span className="text-red-700">Configuration Issues</span>
                    </>
                  )}
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    {envStatus.supabaseUrl ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-600" />
                    )}
                    <span className={envStatus.supabaseUrl ? 'text-green-700' : 'text-red-700'}>
                      Supabase URL: {envStatus.supabaseUrl ? 'Valid' : 'MISSING'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {envStatus.anonKey ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-600" />
                    )}
                    <span className={envStatus.anonKey ? 'text-green-700' : 'text-red-700'}>
                      Anon Key: {envStatus.anonKey ? 'Valid' : 'MISSING'}
                    </span>
                  </div>
                  {envStatus.errors.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-red-200">
                      {envStatus.errors.map((error, i) => (
                        <div key={i} className="text-red-700 text-xs">
                          {error}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Step 1: Email */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                1
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Enter Your Email</h2>
            </div>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={handleEmailChange}
                placeholder="your@email.com"
                className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl text-lg focus:outline-none focus:ring-2 transition-colors ${
                  email && emailValid
                    ? 'border-emerald-300 focus:border-emerald-500 focus:ring-emerald-200'
                    : email && !emailValid
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                    : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
                }`}
              />
              {email && emailValid && (
                <CheckCircle className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-emerald-500" />
              )}
            </div>
            {email && !emailValid && (
              <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                Please enter a valid email address
              </p>
            )}
          </div>

          {/* Step 2: Upload Photos */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                2
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Upload 3 Photos</h2>
            </div>
            <p className="text-gray-600 mb-6">
              Drag and drop or click to upload your menu, interior, and exterior photos
            </p>

            <div className="space-y-6">
              {/* Menu Photo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  1. Menu Board Photo
                </label>
                <ImageUpload
                  label="Menu Photo"
                  onImageSelect={setMenuImage}
                  currentImage={menuImage}
                />
              </div>

              {/* Interior Photo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  2. Interior/Setup Photo
                </label>
                <ImageUpload
                  label="Interior Photo"
                  onImageSelect={setInteriorImage}
                  currentImage={interiorImage}
                />
              </div>

              {/* Exterior Photo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  3. Exterior/Location Photo
                </label>
                <ImageUpload
                  label="Exterior Photo"
                  onImageSelect={setExteriorImage}
                  currentImage={exteriorImage}
                />
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Analyze Button */}
          <button
            onClick={handleAnalyze}
            disabled={!allImagesUploaded || !emailValid || analyzing}
            className={`w-full py-4 rounded-xl font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-3 ${
              allImagesUploaded && emailValid && !analyzing
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {analyzing ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Analyzing Your Photos...
              </>
            ) : (
              <>
                <Sparkles className="w-6 h-6" />
                Get Free Revenue Insights
              </>
            )}
          </button>

          {/* Info Footer */}
          <div className="mt-6 text-center text-sm text-gray-500">
            <p>Your photos are analyzed securely and privately.</p>
            <p className="mt-1">Results delivered instantly to your email.</p>
          </div>
        </div>

        {/* What You'll Get */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Menu Analysis</h3>
            <p className="text-sm text-gray-600">
              Identify your menu items and current pricing strategy
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Revenue Opportunities</h3>
            <p className="text-sm text-gray-600">
              Discover quick wins to increase your revenue
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
              <Camera className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Location Insights</h3>
            <p className="text-sm text-gray-600">
              Understand your location's potential and positioning
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
