import { useState } from 'react';
import { analyzePhotos, generateExecutiveReport, PhotoAnalysisResult } from '../../lib/openai';
import { Loader2, CheckCircle, AlertCircle, Brain, ArrowLeft } from 'lucide-react';
import { ImageUpload } from '../../components/ImageUpload';

interface TestGPTVisionProps {
  onBack: () => void;
}

export default function TestGPTVision({ onBack }: TestGPTVisionProps) {
  const [menuUrl, setMenuUrl] = useState('');
  const [interiorUrl, setInteriorUrl] = useState('');
  const [exteriorUrl, setExteriorUrl] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [location, setLocation] = useState('Las Vegas, NV');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<PhotoAnalysisResult | null>(null);
  const [report, setReport] = useState<string>('');
  const [error, setError] = useState('');
  const userId = 'test-user';

  const handleAnalyze = async () => {
    if (!menuUrl || !interiorUrl || !exteriorUrl) {
      setError('Please upload all 3 photos');
      return;
    }

    setAnalyzing(true);
    setError('');
    setResult(null);
    setReport('');

    try {
      const analysisResult = await analyzePhotos({
        menuPhotoUrl: menuUrl,
        interiorPhotoUrl: interiorUrl,
        exteriorPhotoUrl: exteriorUrl,
        businessContext: {
          name: businessName || 'Food Truck',
          location: location,
          businessType: 'food truck',
        },
      });

      setResult(analysisResult);

      const executiveReport = await generateExecutiveReport(analysisResult);
      setReport(executiveReport);
    } catch (err: any) {
      console.error('Analysis error:', err);
      setError(err.message || 'Analysis failed. Please check your API key and try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-400 hover:text-[#00FF88] mb-6 transition"
        >
          <ArrowLeft size={20} />
          <span className="font-semibold">Back</span>
        </button>

        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl shadow-[0_0_40px_rgba(0,217,255,0.2)] border border-[#00D9FF]/30 p-8 mb-8">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <Brain className="text-[#00FF88]" size={32} />
              <div>
                <h1 className="text-3xl font-bold text-white">FREE AI Revenue Scan</h1>
                <p className="text-gray-300">
                  <span className="line-through text-gray-500">$500 Value</span>{' '}
                  <span className="text-[#00FF88] font-bold">→ FREE Today</span>
                </p>
              </div>
            </div>
            <div className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] px-6 py-2 rounded-full">
              <span className="text-white font-black text-sm">LIMITED TIME OFFER</span>
            </div>
          </div>

          <div className="bg-[#00FF88]/10 border border-[#00FF88]/30 rounded-lg p-4 mb-6">
            <p className="text-[#00FF88] font-semibold text-sm">
              ✨ Upload 3 photos → Get instant AI analysis → See hidden revenue opportunities
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-[#FF006E]/10 border border-[#FF006E] rounded-lg flex items-start gap-2">
              <AlertCircle className="text-[#FF006E] flex-shrink-0 mt-0.5" size={20} />
              <div className="text-[#FF006E] text-sm">{error}</div>
            </div>
          )}

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Business Name (Optional)
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg focus:ring-2 focus:ring-[#00FF88] focus:border-[#00FF88] outline-none text-white placeholder-gray-500"
                placeholder="Tacos El Gordo"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg focus:ring-2 focus:ring-[#00FF88] focus:border-[#00FF88] outline-none text-white placeholder-gray-500"
                placeholder="Las Vegas, NV"
              />
            </div>

            <ImageUpload
              label="📋 Menu Photo"
              icon="📋"
              folder="menu"
              userId={userId}
              onUploadComplete={(file, url) => setMenuUrl(url)}
              helpText="Upload a clear photo of the menu"
            />

            <ImageUpload
              label="🏠 Interior Photo"
              icon="🏠"
              folder="interior"
              userId={userId}
              onUploadComplete={(file, url) => setInteriorUrl(url)}
              helpText="Upload a photo of the interior space"
            />

            <ImageUpload
              label="🏢 Exterior Photo"
              icon="🏢"
              folder="exterior"
              userId={userId}
              onUploadComplete={(file, url) => setExteriorUrl(url)}
              helpText="Upload a photo of the exterior/storefront"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={analyzing || !menuUrl || !interiorUrl || !exteriorUrl}
            className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] text-black font-bold py-4 px-6 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,217,255,0.3)] flex items-center justify-center gap-2"
          >
            {analyzing ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                <span>Analyzing with GPT-4 Vision...</span>
              </>
            ) : (
              <>
                <Brain size={20} />
                <span>Analyze Photos</span>
              </>
            )}
          </button>

          {result && (
            <div className="mt-8 space-y-6">
              <div className="flex items-center gap-2 text-[#00FF88] pb-4 border-b border-[#00D9FF]/30">
                <CheckCircle size={24} />
                <span className="text-xl font-bold">Analysis Complete!</span>
              </div>

              <div className="bg-[#00D9FF]/10 border border-[#00D9FF]/50 rounded-lg p-6">
                <h3 className="text-lg font-bold text-white mb-2">Analysis Metrics</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-400">Efficiency Score:</span>
                    <span className="ml-2 font-bold text-white">{result.efficiencyScore}/100</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Confidence:</span>
                    <span className="ml-2 font-bold text-white">
                      {Math.round(result.confidence * 100)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400">Menu Items Found:</span>
                    <span className="ml-2 font-bold text-white">{result.menuItems.length}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Opportunities:</span>
                    <span className="ml-2 font-bold text-white">
                      {result.revenueOpportunities.length}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white mb-3">Summary</h3>
                <p className="text-gray-300 bg-[#0a0a0a] p-4 rounded-lg border border-[#00D9FF]/30">{result.summary}</p>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white mb-3">Menu Items Detected</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.menuItems.map((item, index) => (
                    <div key={index} className="bg-[#0a0a0a] p-3 rounded-lg border border-[#00D9FF]/30">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-semibold text-white">{item.name}</span>
                        <span className="text-[#00FF88] font-bold">${item.price.toFixed(2)}</span>
                      </div>
                      <div className="text-xs text-gray-500">{item.category}</div>
                      {item.description && (
                        <div className="text-xs text-gray-400 mt-1">{item.description}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white mb-3">Revenue Opportunities</h3>
                <div className="space-y-3">
                  {result.revenueOpportunities.map((opportunity, index) => (
                    <div key={index} className="bg-[#FF6B35]/10 p-4 rounded-lg border border-[#FF6B35]/50">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-white">{opportunity.issue}</h4>
                        <div className="flex gap-2">
                          <span
                            className={`text-xs px-2 py-1 rounded border ${
                              opportunity.priority === 'high'
                                ? 'bg-[#FF006E]/20 text-[#FF006E] border-[#FF006E]/50'
                                : opportunity.priority === 'medium'
                                ? 'bg-[#FF6B35]/20 text-[#FF6B35] border-[#FF6B35]/50'
                                : 'bg-[#00FF88]/20 text-[#00FF88] border-[#00FF88]/50'
                            }`}
                          >
                            {opportunity.priority}
                          </span>
                          <span className="text-xs px-2 py-1 rounded bg-[#00D9FF]/20 text-[#00D9FF] border border-[#00D9FF]/50">
                            {opportunity.implementationDifficulty}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-400 mb-2">
                        <strong>Current:</strong> {opportunity.currentState}
                      </p>
                      <p className="text-sm text-gray-300 mb-2">
                        <strong>Recommendation:</strong> {opportunity.recommendation}
                      </p>
                      <div className="text-sm font-bold text-[#00FF88]">
                        Potential Impact: ${opportunity.estimatedAnnualImpact.toLocaleString()}/year
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {report && (
                <div>
                  <h3 className="text-lg font-bold text-white mb-3">Executive Report</h3>
                  <div className="bg-[#0a0a0a] p-6 rounded-lg border border-[#00D9FF]/30 whitespace-pre-wrap text-sm text-gray-300">
                    {report}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-lg font-bold text-white mb-3">Observations</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-[#00FF88] mb-2">Menu</h4>
                    <ul className="space-y-1">
                      {result.observations.menu.map((obs, index) => (
                        <li key={index} className="text-sm text-gray-400 flex items-start gap-2">
                          <span className="text-[#00FF88] mt-1">•</span>
                          <span>{obs}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#00D9FF] mb-2">Interior</h4>
                    <ul className="space-y-1">
                      {result.observations.interior.map((obs, index) => (
                        <li key={index} className="text-sm text-gray-400 flex items-start gap-2">
                          <span className="text-[#00D9FF] mt-1">•</span>
                          <span>{obs}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#FF6B35] mb-2">Exterior</h4>
                    <ul className="space-y-1">
                      {result.observations.exterior.map((obs, index) => (
                        <li key={index} className="text-sm text-gray-400 flex items-start gap-2">
                          <span className="text-[#FF6B35] mt-1">•</span>
                          <span>{obs}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
