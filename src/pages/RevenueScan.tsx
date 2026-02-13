import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImageUpload } from '../components/ImageUpload';
import { Camera, Sparkles, TrendingUp, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { invokeEdgeFunctionWithTimeout } from '../lib/edgeFunctionInvoker';
import { runAllDiagnostics } from '../lib/edgeFunctionDiagnostics';

interface RevenueScanProps {
  onNavigateToResults?: (scanId: string) => void;
  onBack?: () => void;
}

interface UploadedImage {
  file: File;
  url: string;
}

export default function RevenueScan({ onNavigateToResults, onBack }: RevenueScanProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [menuImage, setMenuImage] = useState<UploadedImage | null>(null);
  const [interiorImage, setInteriorImage] = useState<UploadedImage | null>(null);
  const [exteriorImage, setExteriorImage] = useState<UploadedImage | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allImagesUploaded = menuImage && interiorImage && exteriorImage;

  const handleAnalyze = async () => {
    if (!allImagesUploaded) return;

    try {
      setAnalyzing(true);
      setError(null);

      // Create scan record in database
      const { data: scanData, error: scanError } = await supabase
        .from('revenue_scans')
        .insert({
          user_id: user?.id || null,
          menu_photo_url: menuImage.url,
          interior_photo_url: interiorImage.url,
          exterior_photo_url: exteriorImage.url,
          scan_status: 'processing'
        })
        .select()
        .single();

      if (scanError) throw scanError;

      // Call AI analysis edge function with 30-second timeout
      const analysisResult = await invokeEdgeFunctionWithTimeout(
        'ai-revenue-analysis',
        {
          body: {
            scanId: scanData.id,
            menuImageUrl: menuImage.url,
            interiorImageUrl: interiorImage.url,
            exteriorImageUrl: exteriorImage.url
          }
        },
        30000
      );

      if (analysisResult.error) throw analysisResult.error;
      const analysisData = analysisResult.data;

      // Transform opportunities into leaks format that ResultsPage expects
      const leaks = (analysisData.opportunities || []).map((opp: any, index: number) => {
        // Extract annual value from impact string (e.g., "$2,400/month" -> $28,800/year)
        const impactMatch = opp.impact?.match(/[\d,]+/);
        const monthlyValue = impactMatch ? parseInt(impactMatch[0].replace(/,/g, '')) : 0;
        const annualValue = opp.impact?.includes('/month') ? monthlyValue * 12 : monthlyValue;

        return {
          issue: opp.title || `Opportunity ${index + 1}`,
          explanation: opp.description || '',
          fix: opp.implementation || opp.description || 'Implement this strategy',
          annualLoss: annualValue,
          costToFix: opp.cost || (opp.effort === 'Low' ? 'Free' : '$50-200'),
          timeToFix: opp.timeline || (opp.effort === 'Low' ? '1-2 days' : '1 week'),
          priority: annualValue > 15000 ? 'High' : annualValue > 8000 ? 'Medium' : 'Low',
          category: 'Revenue Opportunity',
          confidence: 'High',
          difficulty: opp.effort || 'Medium'
        };
      });

      // Calculate total annual opportunity
      const totalAnnualLoss = leaks.reduce((sum: number, leak: any) => sum + leak.annualLoss, 0);

      // Update scan with results in the format ResultsPage expects
      const { error: updateError } = await supabase
        .from('revenue_scans')
        .update({
          status: 'completed',
          scan_status: 'completed',
          ai_analysis: analysisData.analysis,
          revenue_opportunities: analysisData.opportunities,
          efficiency_score: analysisData.efficiencyScore || 72,
          leaks: leaks,
          total_annual_loss: totalAnnualLoss,
          completed_at: new Date().toISOString()
        })
        .eq('id', scanData.id);

      if (updateError) throw updateError;

      // Navigate to results
      if (onNavigateToResults) {
        onNavigateToResults(scanData.id);
      } else {
        navigate(`/results/${scanData.id}`);
      }
    } catch (err: any) {
      console.error('Analysis error:', err);

      // Provide detailed error message based on error type
      let errorMessage = 'Failed to analyze images. Please try again.';

      if (err.status === 408) {
        errorMessage = 'Analysis is taking longer than expected. Please try again or contact support if this persists.';
      } else if (err.status === 0) {
        // Network error
        errorMessage = 'Connection issue: Unable to reach analysis service. Please check your connection and try again.';
        // Automatically run diagnostics to help debug
        if (import.meta.env.DEV) {
          console.log('🔧 Running diagnostics...');
          runAllDiagnostics().catch(console.error);
        }
      } else if (err.status === 401) {
        errorMessage = 'Authentication error. Please log in again.';
      } else if (err.status === 429) {
        errorMessage = 'Too many requests. Please wait a moment and try again.';
      } else if (err.status >= 500) {
        errorMessage = 'Server error: The analysis service is having issues. Please try again in a moment.';
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleRunDiagnostics = async () => {
    console.log('🚀 User requested diagnostics');
    await runAllDiagnostics();
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  // Redirect to signup if not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center px-4">
        <div className="max-w-2xl w-full text-center bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#FF6B35]/30 rounded-2xl p-8">
          <div className="w-20 h-20 bg-[#FF6B35]/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Camera className="text-[#FF6B35]" size={40} />
          </div>
          <h2 className="text-3xl font-black text-white mb-4">
            Sign Up to Start Your Free Scan
          </h2>
          <p className="text-gray-300 mb-8">
            Create a free account to unlock your AI-powered revenue analysis.
            Takes less than 60 seconds.
          </p>
          <button
            onClick={() => navigate('/signup')}
            className="px-8 py-4 bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] text-white font-bold rounded-lg hover:shadow-lg hover:shadow-[#FF6B35]/50 transition-all"
          >
            Sign Up Free - No Credit Card
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] text-white">
      {/* Header */}
      <div className="border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <button
              onClick={handleBack}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ← Back
            </button>
            <div className="text-center flex-1">
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                <span className="text-[#FF6B35]">FREE</span> $500 Revenue Scan
              </h1>
              <p className="text-gray-400 text-sm mt-1">Upload 3 photos, get instant AI analysis</p>
            </div>
            <div className="w-20"></div>
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className={`flex items-center gap-2 ${menuImage ? 'text-[#00FF88]' : 'text-gray-500'}`}>
            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${
              menuImage ? 'border-[#00FF88] bg-[#00FF88]/20' : 'border-gray-600'
            }`}>
              {menuImage ? '✓' : '1'}
            </div>
            <span className="text-sm font-semibold hidden sm:inline">Menu</span>
          </div>
          <div className="w-12 h-px bg-gray-700"></div>
          <div className={`flex items-center gap-2 ${interiorImage ? 'text-[#00FF88]' : 'text-gray-500'}`}>
            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${
              interiorImage ? 'border-[#00FF88] bg-[#00FF88]/20' : 'border-gray-600'
            }`}>
              {interiorImage ? '✓' : '2'}
            </div>
            <span className="text-sm font-semibold hidden sm:inline">Interior</span>
          </div>
          <div className="w-12 h-px bg-gray-700"></div>
          <div className={`flex items-center gap-2 ${exteriorImage ? 'text-[#00FF88]' : 'text-gray-500'}`}>
            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${
              exteriorImage ? 'border-[#00FF88] bg-[#00FF88]/20' : 'border-gray-600'
            }`}>
              {exteriorImage ? '✓' : '3'}
            </div>
            <span className="text-sm font-semibold hidden sm:inline">Exterior</span>
          </div>
        </div>

        {/* Upload Section */}
        <div className="max-w-4xl mx-auto space-y-6 mb-8">
          <ImageUpload
            label="Menu Board"
            icon="📋"
            helpText="Capture your full menu with prices clearly visible"
            folder="revenue-scans"
            userId={user.id}
            onUploadComplete={(file, url) => setMenuImage({ file, url })}
          />

          <ImageUpload
            label="Truck Interior"
            icon="🍳"
            helpText="Show your cooking equipment and workspace setup"
            folder="revenue-scans"
            userId={user.id}
            onUploadComplete={(file, url) => setInteriorImage({ file, url })}
          />

          <ImageUpload
            label="Truck Exterior"
            icon="🚚"
            helpText="Full view of your truck's branding and condition"
            folder="revenue-scans"
            userId={user.id}
            onUploadComplete={(file, url) => setExteriorImage({ file, url })}
          />
        </div>

        {/* What You'll Get */}
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00D9FF]/30 rounded-2xl p-6 mb-8">
          <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
            <Sparkles className="text-[#00D9FF]" size={24} />
            What You'll Get in Your Report:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-[#00FF88] rounded-full mt-2"></div>
              <div>
                <p className="text-white font-semibold">Menu Pricing Analysis</p>
                <p className="text-gray-400 text-sm">Find underpriced items costing you money</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-[#00FF88] rounded-full mt-2"></div>
              <div>
                <p className="text-white font-semibold">Efficiency Score (0-100)</p>
                <p className="text-gray-400 text-sm">See how your operation compares</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-[#00FF88] rounded-full mt-2"></div>
              <div>
                <p className="text-white font-semibold">Revenue Opportunities</p>
                <p className="text-gray-400 text-sm">Specific fixes with dollar impact</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-[#00FF88] rounded-full mt-2"></div>
              <div>
                <p className="text-white font-semibold">Quick Win Actions</p>
                <p className="text-gray-400 text-sm">Changes you can make today</p>
              </div>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="max-w-4xl mx-auto bg-red-500/10 border border-red-500/50 rounded-lg p-6 mb-8">
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle className="text-red-400 flex-shrink-0 mt-1" size={20} />
              <div className="flex-1">
                <p className="text-red-400 font-semibold mb-2">Unable to Analyze</p>
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            </div>
            {import.meta.env.DEV && (
              <button
                onClick={handleRunDiagnostics}
                className="mt-4 text-xs px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded border border-red-400/50 transition-colors"
              >
                Run Diagnostics
              </button>
            )}
          </div>
        )}

        {/* Analyze Button */}
        <div className="max-w-4xl mx-auto text-center">
          <button
            onClick={handleAnalyze}
            disabled={!allImagesUploaded || analyzing}
            className={`group inline-flex items-center gap-3 px-12 py-6 rounded-xl font-black text-xl transition-all ${
              allImagesUploaded && !analyzing
                ? 'bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] hover:shadow-lg hover:shadow-[#FF6B35]/50 text-white transform hover:scale-105'
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
            }`}
          >
            {analyzing ? (
              <>
                <Loader2 className="animate-spin" size={24} />
                <span>Analyzing Your Truck...</span>
              </>
            ) : (
              <>
                <TrendingUp size={24} />
                <span>Analyze My Revenue</span>
                <ArrowRight className="group-hover:translate-x-2 transition-transform" size={24} />
              </>
            )}
          </button>
          {!allImagesUploaded && (
            <p className="text-gray-500 text-sm mt-4">
              Upload all 3 photos to continue
            </p>
          )}
          {analyzing && (
            <p className="text-[#00D9FF] text-sm mt-4 animate-pulse">
              AI is analyzing your photos... This takes about 30 seconds
            </p>
          )}
        </div>

        {/* Social Proof */}
        <div className="max-w-4xl mx-auto mt-12 text-center">
          <p className="text-gray-400 mb-4">Vegas Beta - AI-powered analysis reveals:</p>
          <div className="flex items-center justify-center gap-8">
            <div>
              <div className="text-2xl font-black text-[#FF6B35]">$6,669</div>
              <div className="text-xs text-gray-500">Avg. Opportunity</div>
            </div>
            <div className="w-px h-12 bg-gray-700"></div>
            <div>
              <div className="text-2xl font-black text-[#00FF88]">87%</div>
              <div className="text-xs text-gray-500">Take Action</div>
            </div>
            <div className="w-px h-12 bg-gray-700"></div>
            <div>
              <div className="text-2xl font-black text-[#00D9FF]">$847K+</div>
              <div className="text-xs text-gray-500">Total Found</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
