import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import runEnsembleAnalysis from '../services/ai/ensemble';
import { createPendingScan, formatCurrency, getPriorityColor, getDifficultyColor, getCategoryIcon } from '../lib/revenueAnalysis';
import { CheckCircle, Loader2, ArrowLeft, Brain, TrendingUp, DollarSign, AlertCircle, X, Clock, Shield, ClipboardCheck } from 'lucide-react';
import AnalysisLoadingScreen from '../components/AnalysisLoadingScreen';
import { HealthInspectorService } from '../lib/ai/healthInspector';
import { InspectionReport } from '../lib/ai/types';
import { ImageUpload } from '../components/ImageUpload';


interface RevenueAuditorProps {
  onBack: () => void;
  onNavigateToResults?: (analysisId: string) => void;
}

export default function RevenueAuditor({ onBack, onNavigateToResults }: RevenueAuditorProps) {
  const { user } = useAuth();
  const [menuFile, setMenuFile] = useState<File | null>(null);
  const [interiorFile, setInteriorFile] = useState<File | null>(null);
  const [exteriorFile, setExteriorFile] = useState<File | null>(null);
  const [menuUrl, setMenuUrl] = useState<string>('');
  const [interiorUrl, setInteriorUrl] = useState<string>('');
  const [exteriorUrl, setExteriorUrl] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(1);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorDetails, setErrorDetails] = useState('');
  const [results, setResults] = useState<any>(null);
  const [inspectionReport, setInspectionReport] = useState<InspectionReport | null>(null);
  const [showInspectionReport, setShowInspectionReport] = useState(false);
  const [pastScans, setPastScans] = useState<any[]>([]);
  const [showPastScans, setShowPastScans] = useState(false);


  useEffect(() => {
    loadPastScans();
  }, [user]);

  useEffect(() => {
    if (!analyzing) return;

    const messages = [
      { text: '📸 Processing your photos...', duration: 8000 },
      { text: '🔍 Analyzing menu & setup...', duration: 8000 },
      { text: '🌐 Checking market data...', duration: 16000 },
      { text: '💰 Calculating opportunities...', duration: 16000 },
      { text: '📊 Generating your report...', duration: 12000 },
      { text: '✨ Almost done...', duration: 0 },
    ];

    let currentIndex = 0;
    let timeoutId: NodeJS.Timeout;

    const updateMessage = () => {
      if (currentIndex < messages.length) {
        setLoadingMessage(messages[currentIndex].text);
        if (messages[currentIndex].duration > 0) {
          timeoutId = setTimeout(() => {
            currentIndex++;
            updateMessage();
          }, messages[currentIndex].duration);
        }
      }
    };

    updateMessage();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [analyzing]);

  const loadPastScans = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('revenue_scans')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .order('created_at', { ascending: false })
      .limit(10);

    if (!error && data) {
      setPastScans(data);
    }
  };

  const uploadFile = async (file: File, folder: string): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${user?.id}/${folder}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('images')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('images')
      .getPublicUrl(fileName);

    return publicUrl;
  };

  const saveAnalysisToDatabase = async (analysisResult: any, photoUrls: any, scanId: string) => {
    const { data, error } = await supabase
      .from('revenue_scans')
      .update({
        analysis_id: analysisResult.analysisId,
        leaks: analysisResult.data.leaks,
        total_annual_loss: analysisResult.data.summary.totalAnnualLoss,
        efficiency_score: analysisResult.data.summary.efficiencyScore,
        executive_summary: analysisResult.data.executiveSummary,
        methodology: analysisResult.data.methodology,
        sources: analysisResult.data.sources,
        observations: analysisResult.data.observations,
        performance: analysisResult.data.performance,
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', scanId)
      .eq('user_id', user?.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  };

  const handleScan = async () => {
    if (!menuFile || !interiorFile || !exteriorFile) {
      setError('Please upload all 3 photos before scanning.');
      return;
    }

    setAnalyzing(true);
    setCurrentStep(2);
    setError('');
    setShowErrorModal(false);
    setResults(null);
    setUploadProgress(0);

    let scanId: string | null = null;

    try {
      setLoadingMessage('📸 Processing your photos...');
      setUploadProgress(20);

      const photoUrls = {
        menu: menuUrl,
        interior: interiorUrl,
        exterior: exteriorUrl,
      };

      setUploadProgress(40);

      setLoadingMessage('🔍 Creating scan record...');
      scanId = await createPendingScan(user!.id, photoUrls);

      setLoadingMessage('🧠 Running AI ensemble analysis...');
      setUploadProgress(75);

      const analysisResult = await runEnsembleAnalysis(
        photoUrls,
        {
          userId: user!.id,
          truckName: user!.email,
          email: user!.email
        }
      );

      if (!analysisResult.success) {
        throw new Error(analysisResult.error?.message || 'Analysis failed');
      }

      setLoadingMessage('🔍 Running health & safety inspection...');
      setUploadProgress(80);

      const anthropicKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
      if (anthropicKey && interiorFile) {
        try {
          const inspector = new HealthInspectorService(anthropicKey);
          const inspection = await inspector.inspectPhotos([interiorFile]);
          setInspectionReport(inspection);
        } catch (inspErr) {
          console.error('Health inspection failed:', inspErr);
        }
      }

      setUploadProgress(92);
      setLoadingMessage('💾 Saving results...');

      const savedScan = await saveAnalysisToDatabase(analysisResult, photoUrls, scanId);

      setUploadProgress(100);
      setCurrentStep(3);

      const formattedResult = {
        id: savedScan.id,
        totalAnnualLoss: analysisResult.data.summary.totalAnnualLoss,
        efficiencyScore: analysisResult.data.summary.efficiencyScore,
        leaks: analysisResult.data.leaks,
        executiveSummary: analysisResult.data.executiveSummary,
        methodology: analysisResult.data.methodology,
        created_at: savedScan.created_at,
      };

      setResults(formattedResult);
      await loadPastScans();

      setLoadingMessage('✅ Analysis complete!');
      setAnalysisComplete(true);

    } catch (err: any) {
      console.error('Analysis error:', err);
      const errorMessage = err.message || 'Analysis failed. Please try again.';
      setError(errorMessage);
      setErrorDetails(err.stack || JSON.stringify(err));
      setShowErrorModal(true);
      setCurrentStep(1);
      setAnalyzing(false);
      setAnalysisComplete(false);

      if (scanId) {
        await supabase
          .from('revenue_scans')
          .update({ status: 'failed', error_message: errorMessage })
          .eq('id', scanId);
      }
    }
  };

  const handleLoadingComplete = () => {
    setAnalyzing(false);
    setAnalysisComplete(false);
    setLoadingMessage('');
    setUploadProgress(0);
  };

  const allFilesUploaded = menuFile && interiorFile && exteriorFile;

  if (results) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={() => setResults(null)}
            className="flex items-center gap-2 text-gray-600 hover:text-[#00D9FF] mb-6 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-semibold">Back to Scanner</span>
          </button>

          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold text-gray-900">Revenue Leak Analysis</h1>
              <div className="flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle className="text-green-600" size={20} />
                <span className="text-green-700 font-semibold">
                  {results.efficiencyScore}/100 Score
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-6 rounded-xl border-2 border-[#00D9FF]/50">
                <DollarSign className="text-[#00D9FF] mb-2" size={32} />
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {formatCurrency(results.totalAnnualLoss)}
                </div>
                <div className="text-sm text-gray-600">Annual Revenue Loss</div>
                <div className="text-xs text-[#00D9FF] font-semibold mt-2">
                  {results.leaks.length} leaks found
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-xl border-2 border-blue-200">
                <TrendingUp className="text-blue-600 mb-2" size={32} />
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {results.leaks.filter(l => l.priority === 'high').length}
                </div>
                <div className="text-sm text-gray-600">High Priority Fixes</div>
                <div className="text-xs text-blue-600 font-semibold mt-2">
                  Start with these first
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl border-2 border-green-200">
                <Brain className="text-green-600 mb-2" size={32} />
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {results.leaks.filter(l => l.difficulty === 'easy').length}
                </div>
                <div className="text-sm text-gray-600">Quick Wins</div>
                <div className="text-xs text-green-600 font-semibold mt-2">
                  Easy to implement
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Revenue Leaks Found</h2>
                <div className="space-y-4">
                  {results.leaks.map((leak: any, index: number) => (
                    <div key={index} className="bg-gray-50 p-5 rounded-lg border border-gray-200 hover:shadow-md transition">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3 flex-1">
                          <span className="text-2xl">{getCategoryIcon(leak.category)}</span>
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-900 text-lg mb-1">{leak.issue}</h3>
                            <div className="flex gap-2 mb-2">
                              <span className={`text-xs px-2 py-1 rounded border ${getPriorityColor(leak.priority)}`}>
                                {leak.priority.toUpperCase()}
                              </span>
                              <span className={`text-xs px-2 py-1 rounded border ${getDifficultyColor(leak.difficulty)}`}>
                                {leak.difficulty.toUpperCase()}
                              </span>
                              <span className="text-xs px-2 py-1 rounded bg-gray-200 text-gray-700">
                                {leak.category}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <div className="text-2xl font-bold text-[#00D9FF]">
                            {formatCurrency(leak.annualLoss)}
                          </div>
                          <div className="text-xs text-gray-500">per year</div>
                        </div>
                      </div>

                      <p className="text-sm text-gray-700 mb-4 leading-relaxed">{leak.explanation}</p>

                      <div className="bg-white p-4 rounded-lg border border-gray-200">
                        <div className="flex items-start gap-2 mb-2">
                          <CheckCircle size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <div className="text-xs font-semibold text-gray-700 mb-1">RECOMMENDED FIX:</div>
                            <p className="text-sm text-gray-900 font-medium">{leak.fix}</p>
                          </div>
                        </div>
                        <div className="flex gap-4 mt-3 text-xs">
                          <div className="flex items-center gap-1">
                            <DollarSign size={12} className="text-gray-500" />
                            <span className="text-gray-600">Cost: <strong>{leak.costToFix}</strong></span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock size={12} className="text-gray-500" />
                            <span className="text-gray-600">Time: <strong>{leak.timeToFix}</strong></span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {results.executiveSummary && (
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200 rounded-xl p-6 mb-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Brain className="text-blue-600" size={24} />
                    Executive Summary
                  </h2>
                  <p className="text-gray-700 leading-relaxed">{results.executiveSummary}</p>
                </div>
              )}

              {inspectionReport && (
                <div className="bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-300 rounded-xl p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <Shield className="text-red-600" size={24} />
                      Health & Safety Inspection
                    </h2>
                    <div className={`px-4 py-2 rounded-lg font-bold text-2xl ${
                      inspectionReport.score.letter_grade === 'A' ? 'bg-green-100 text-green-700' :
                      inspectionReport.score.letter_grade === 'B' ? 'bg-blue-100 text-blue-700' :
                      inspectionReport.score.letter_grade === 'C' ? 'bg-yellow-100 text-yellow-700' :
                      inspectionReport.score.letter_grade === 'D' ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      Grade: {inspectionReport.score.letter_grade}
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-gray-700">Health Score:</span>
                      <span className="text-2xl font-bold text-gray-900">{inspectionReport.score.total_points}/100</span>
                    </div>
                    {inspectionReport.score.deductions.length > 0 && (
                      <div className="text-sm text-gray-600 mt-2">
                        <div className="font-semibold mb-1">Deductions:</div>
                        {inspectionReport.score.deductions.map((d, i) => (
                          <div key={i} className="flex justify-between py-1">
                            <span>{d.count}x {d.severity} violations</span>
                            <span className="text-red-600 font-semibold">-{d.points} pts</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <p className="text-gray-700 mb-4">{inspectionReport.summary}</p>

                  {inspectionReport.violations.length > 0 ? (
                    <>
                      <button
                        onClick={() => setShowInspectionReport(!showInspectionReport)}
                        className="w-full bg-white hover:bg-gray-50 border-2 border-gray-300 text-gray-900 font-semibold py-3 px-4 rounded-lg transition flex items-center justify-center gap-2 mb-4"
                      >
                        <ClipboardCheck size={20} />
                        {showInspectionReport ? 'Hide' : 'View'} Full Inspection Report ({inspectionReport.violations.length} violations)
                      </button>

                      {showInspectionReport && (
                        <div className="space-y-4">
                          {inspectionReport.violations.map((violation, index) => (
                            <div key={index} className={`bg-white p-4 rounded-lg border-2 ${
                              violation.severity === 'CRITICAL' ? 'border-red-500 bg-red-50' :
                              violation.severity === 'HIGH' ? 'border-orange-500 bg-[#00D9FF]/10' :
                              violation.severity === 'MEDIUM' ? 'border-yellow-500 bg-yellow-50' :
                              'border-gray-300'
                            }`}>
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className={`text-xs px-2 py-1 rounded font-bold ${
                                      violation.severity === 'CRITICAL' ? 'bg-red-600 text-white' :
                                      violation.severity === 'HIGH' ? 'bg-orange-600 text-white' :
                                      violation.severity === 'MEDIUM' ? 'bg-yellow-600 text-white' :
                                      'bg-gray-600 text-white'
                                    }`}>
                                      {violation.severity}
                                    </span>
                                    <h3 className="font-bold text-gray-900">{violation.label}</h3>
                                  </div>
                                  <p className="text-sm text-gray-700 mb-2">{violation.description}</p>
                                  <div className="text-xs text-gray-600 mb-2">
                                    <strong>Location:</strong> {violation.location}
                                  </div>
                                </div>
                              </div>
                              <div className="bg-white p-3 rounded border border-gray-200 mt-2">
                                <div className="text-xs font-semibold text-green-700 mb-1">CORRECTIVE ACTION:</div>
                                <p className="text-sm text-gray-900">{violation.corrective_action}</p>
                              </div>
                            </div>
                          ))}

                          <div className="bg-white p-4 rounded-lg border border-gray-300 mt-4">
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                              <ClipboardCheck size={18} />
                              24-Hour Action Checklist
                            </h3>
                            <div className="space-y-2">
                              {inspectionReport.checklist.map((item, index) => (
                                <div key={index} className="text-sm text-gray-700 flex gap-2">
                                  {item.startsWith('---') ? (
                                    <div className="w-full border-t border-gray-300 my-1"></div>
                                  ) : (
                                    <>
                                      <span className="text-gray-400">•</span>
                                      <span>{item}</span>
                                    </>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="bg-gray-900 text-white p-4 rounded-lg">
                            <h3 className="font-bold mb-3">Inspector's Narrative Report</h3>
                            <pre className="text-xs whitespace-pre-wrap font-mono leading-relaxed">
                              {inspectionReport.narrative_report}
                            </pre>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4 text-center">
                      <CheckCircle className="mx-auto text-green-600 mb-2" size={32} />
                      <p className="font-bold text-green-800">No violations detected!</p>
                      <p className="text-sm text-green-700 mt-1">Your facility meets all health and safety standards.</p>
                    </div>
                  )}
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <p className="text-sm text-gray-700">
                  <strong>AI Ensemble Analysis</strong> • {results.methodology?.visionModel} + {results.methodology?.reportGeneration}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Analyzed on {new Date(results.created_at).toLocaleDateString()} at {new Date(results.created_at).toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {analyzing && (
        <AnalysisLoadingScreen
          isComplete={analysisComplete}
          onComplete={handleLoadingComplete}
        />
      )}

      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-[#00D9FF] mb-6 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-semibold">Back to Dashboard</span>
          </button>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">
              💰 Revenue Leak Auditor
            </h1>
            <p className="text-xl text-gray-600">
              Upload 3 photos and find hidden money in 60 seconds
            </p>
          </div>

          {/* Progress Indicator */}
          <div className="flex items-center justify-center gap-2 mb-8 max-w-2xl mx-auto">
            <div className="flex items-center gap-2 flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                currentStep >= 1 ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                1
              </div>
              <div className="flex-1">
                <div className={`font-semibold text-sm ${
                  currentStep >= 1 ? 'text-[#00D9FF]' : 'text-gray-400'
                }`}>
                  Upload Photos
                </div>
              </div>
            </div>
            <div className={`h-1 w-12 ${
              currentStep >= 2 ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF]' : 'bg-gray-200'
            }`}></div>
            <div className="flex items-center gap-2 flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                currentStep >= 2 ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                2
              </div>
              <div className="flex-1">
                <div className={`font-semibold text-sm ${
                  currentStep >= 2 ? 'text-[#00D9FF]' : 'text-gray-400'
                }`}>
                  AI Analysis
                </div>
              </div>
            </div>
            <div className={`h-1 w-12 ${
              currentStep >= 3 ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF]' : 'bg-gray-200'
            }`}></div>
            <div className="flex items-center gap-2 flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                currentStep >= 3 ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                3
              </div>
              <div className="flex-1">
                <div className={`font-semibold text-sm ${
                  currentStep >= 3 ? 'text-[#00D9FF]' : 'text-gray-400'
                }`}>
                  View Results
                </div>
              </div>
            </div>
          </div>

          {error && !showErrorModal && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <ImageUpload
              label="Menu Photo"
              icon="📋"
              helpText="Make sure prices are visible"
              folder="menu"
              userId={user?.id || ''}
              onUploadComplete={(file, url) => {
                setMenuFile(file);
                setMenuUrl(url);
              }}
            />

            <ImageUpload
              label="Interior/Kitchen Photo"
              icon="🚛"
              helpText="Show your cooking area & equipment"
              folder="interior"
              userId={user?.id || ''}
              onUploadComplete={(file, url) => {
                setInteriorFile(file);
                setInteriorUrl(url);
              }}
            />

            <ImageUpload
              label="Exterior/Setup Photo"
              icon="🏪"
              helpText="Show truck exterior & customer area"
              folder="exterior"
              userId={user?.id || ''}
              onUploadComplete={(file, url) => {
                setExteriorFile(file);
                setExteriorUrl(url);
              }}
            />
          </div>

          {/* File Requirements */}
          <div className="bg-[#00D9FF]/10 border border-[#00D9FF]/50 rounded-lg p-4 mb-6">
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-700">
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-green-600" />
                <span>Accepts: JPG, PNG, HEIC</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-green-600" />
                <span>Max size: 10 MB per photo</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-green-600" />
                <span>Tip: Good lighting = better analysis</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleScan}
            disabled={!allFilesUploaded || analyzing}
            className="w-full md:max-w-md mx-auto block bg-gradient-to-r from-[#00FF88] to-[#00D9FF] hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] text-white font-bold py-4 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl text-lg min-h-[60px]"
          >
            {analyzing ? (
              <div className="flex items-center justify-center gap-2">
                <Loader2 className="animate-spin" size={24} />
                <span>Analyzing...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <span>🔍</span>
                <span>SCAN FOR LEAKS</span>
                <span>→</span>
              </div>
            )}
          </button>

          {!allFilesUploaded && (
            <p className="text-center text-sm text-gray-500 mt-3">
              Upload all 3 photos to start scanning
            </p>
          )}

          {pastScans.length > 0 && (
            <div className="mt-6 text-center">
              <button
                onClick={() => setShowPastScans(!showPastScans)}
                className="text-[#00D9FF] font-semibold hover:underline flex items-center justify-center gap-2 mx-auto"
              >
                <Clock size={16} />
                {showPastScans ? 'Hide' : 'View'} Past Scans ({pastScans.length})
              </button>

              {showPastScans && (
                <div className="mt-4 space-y-2">
                  {pastScans.map((scan) => (
                    <div
                      key={scan.id}
                      className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-left hover:bg-gray-100 transition cursor-pointer"
                      onClick={() => setResults(scan)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-gray-900">
                            {scan.efficiency_score}/100 Efficiency Score
                          </div>
                          <div className="text-sm text-gray-600">
                            ${scan.total_annual_loss?.toLocaleString()} annual loss found
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(scan.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Premium Loading Overlay */}
      {analyzing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 animate-in fade-in zoom-in duration-300">
            <div className="text-center">
              <div className="mb-6 flex justify-center">
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-[#00D9FF]/50 rounded-full"></div>
                  <div className="absolute top-0 left-0 w-20 h-20 border-4 border-t-[#FF6B35] rounded-full animate-spin"></div>
                </div>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Analyzing Your Business
              </h2>

              <p className="text-lg text-gray-700 mb-4 min-h-[28px]">
                {loadingMessage}
              </p>

              <div className="text-sm text-gray-500 flex items-center justify-center gap-2">
                <Clock size={14} />
                This usually takes 60-90 seconds
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="text-xs text-gray-600 space-y-1">
                  <div className="flex items-center justify-center gap-2">
                    <Brain size={12} />
                    <span>Claude 3.5 Sonnet Vision Analysis</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <TrendingUp size={12} />
                    <span>Brave Search + Tavily Intelligence</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <DollarSign size={12} />
                    <span>GPT-4 Report Generation</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Modal */}
      {showErrorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-red-100 p-3 rounded-full">
                  <AlertCircle className="text-red-600" size={24} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Analysis Failed</h2>
              </div>
              <button
                onClick={() => setShowErrorModal(false)}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <X size={24} />
              </button>
            </div>

            <p className="text-gray-700 mb-4">
              We encountered an issue while analyzing your photos. This can happen due to:
            </p>

            <ul className="text-sm text-gray-600 space-y-2 mb-6 list-disc list-inside">
              <li>API rate limits or temporary service issues</li>
              <li>Network connectivity problems</li>
              <li>Photo processing errors</li>
            </ul>

            <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg mb-6 font-mono">
              {error}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowErrorModal(false);
                  handleScan();
                }}
                className="flex-1 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] hover:shadow-[0_0_30px_rgba(0,255,136,0.6)] text-white font-bold py-3 px-6 rounded-lg transition"
              >
                Try Again
              </button>
              <button
                onClick={() => setShowErrorModal(false)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-lg transition"
              >
                Cancel
              </button>
            </div>

            <div className="mt-4 text-center">
              <a
                href="mailto:support@ON1ON.live"
                className="text-sm text-[#00D9FF] hover:underline"
              >
                Contact Support
              </a>
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
}
