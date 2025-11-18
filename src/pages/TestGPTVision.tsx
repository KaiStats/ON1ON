import { useState } from 'react';
import { analyzePhotos, generateExecutiveReport, PhotoAnalysisResult } from '../lib/openai';
import { Loader2, CheckCircle, AlertCircle, Brain, ArrowLeft } from 'lucide-react';
import { ImageUpload } from '../components/ImageUpload';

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
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-[#FF6B35] mb-6 transition"
        >
          <ArrowLeft size={20} />
          <span className="font-semibold">Back</span>
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <Brain className="text-[#FF6B35]" size={32} />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">GPT-4 Vision Test</h1>
              <p className="text-gray-600">ON1ON.live - Synthetic Intelligence in GODMODE 🚀</p>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
              <div className="text-red-700 text-sm">{error}</div>
            </div>
          )}

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Business Name (Optional)
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none"
                placeholder="Tacos El Gordo"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none"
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
            className="w-full bg-[#FF6B35] hover:bg-[#ff5722] text-white font-bold py-4 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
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
              <div className="flex items-center gap-2 text-green-600 pb-4 border-b">
                <CheckCircle size={24} />
                <span className="text-xl font-bold">Analysis Complete!</span>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Analysis Metrics</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Efficiency Score:</span>
                    <span className="ml-2 font-bold text-gray-900">{result.efficiencyScore}/100</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Confidence:</span>
                    <span className="ml-2 font-bold text-gray-900">
                      {Math.round(result.confidence * 100)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Menu Items Found:</span>
                    <span className="ml-2 font-bold text-gray-900">{result.menuItems.length}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Opportunities:</span>
                    <span className="ml-2 font-bold text-gray-900">
                      {result.revenueOpportunities.length}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">Summary</h3>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{result.summary}</p>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">Menu Items Detected</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.menuItems.map((item, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-semibold text-gray-900">{item.name}</span>
                        <span className="text-[#FF6B35] font-bold">${item.price.toFixed(2)}</span>
                      </div>
                      <div className="text-xs text-gray-500">{item.category}</div>
                      {item.description && (
                        <div className="text-xs text-gray-600 mt-1">{item.description}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">Revenue Opportunities</h3>
                <div className="space-y-3">
                  {result.revenueOpportunities.map((opportunity, index) => (
                    <div key={index} className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-gray-900">{opportunity.issue}</h4>
                        <div className="flex gap-2">
                          <span
                            className={`text-xs px-2 py-1 rounded ${
                              opportunity.priority === 'high'
                                ? 'bg-red-100 text-red-700'
                                : opportunity.priority === 'medium'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-green-100 text-green-700'
                            }`}
                          >
                            {opportunity.priority}
                          </span>
                          <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700">
                            {opportunity.implementationDifficulty}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Current:</strong> {opportunity.currentState}
                      </p>
                      <p className="text-sm text-gray-700 mb-2">
                        <strong>Recommendation:</strong> {opportunity.recommendation}
                      </p>
                      <div className="text-sm font-bold text-[#FF6B35]">
                        Potential Impact: ${opportunity.estimatedAnnualImpact.toLocaleString()}/year
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {report && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">Executive Report</h3>
                  <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 whitespace-pre-wrap text-sm text-gray-700">
                    {report}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">Observations</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Menu</h4>
                    <ul className="space-y-1">
                      {result.observations.menu.map((obs, index) => (
                        <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="text-[#FF6B35] mt-1">•</span>
                          <span>{obs}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Interior</h4>
                    <ul className="space-y-1">
                      {result.observations.interior.map((obs, index) => (
                        <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="text-[#FF6B35] mt-1">•</span>
                          <span>{obs}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Exterior</h4>
                    <ul className="space-y-1">
                      {result.observations.exterior.map((obs, index) => (
                        <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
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
