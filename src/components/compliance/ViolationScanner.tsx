import { useState } from 'react';
import { Camera, Upload, AlertCircle, CheckCircle, XCircle, Loader, AlertTriangle, FileText, Clock, DollarSign } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface ViolationIssue {
  description: string;
  remediation: string;
  regulationCode: string;
  photoReference?: string;
}

interface ViolationCategory {
  name: string;
  status: 'pass' | 'fail' | 'warning';
  severity: 'critical' | 'major' | 'minor' | null;
  issues: ViolationIssue[];
}

interface ScanResult {
  overallScore: number;
  passFailStatus: string;
  categories: ViolationCategory[];
  violationsFound: number;
  criticalIssues: number;
  majorIssues: number;
  minorIssues: number;
  positiveFindings?: string[];
  recommendations?: string[];
  inspectionReadiness?: string;
  estimatedCostToFix?: number;
  scanDate: string;
  imageUrl: string;
  metadata?: {
    scanType: string;
    location: string;
    photosAnalyzed: number;
  };
}

const uploadCategories = [
  'Exterior View',
  'Interior/Cooking Area',
  'Food Storage',
  'Handwashing Station',
  'Fire Safety Equipment',
  'Waste Disposal Area'
];

export default function ViolationScanner() {
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Exterior View');
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanType, setScanType] = useState<'full' | 'quick'>('full');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setPhotos([file]);

      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setPhotoUrls([url]);
      setScanResult(null);
      setError(null);
    }
  };

  const runScan = async () => {
    if (photos.length === 0) {
      setError('Please upload at least one photo');
      return;
    }

    setScanning(true);
    setError(null);

    try {
      const uploadedUrls: string[] = [];

      for (const photo of photos) {
        const fileName = `compliance-scan-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.jpg`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('images')
          .upload(fileName, photo, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('images')
          .getPublicUrl(fileName);

        uploadedUrls.push(publicUrl);
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error: functionError } = await supabase.functions.invoke('ai-compliance-scan', {
        body: {
          photoUrls: uploadedUrls,
          scanType,
          location: 'Las Vegas, NV'
        }
      });

      if (functionError) throw functionError;

      const scanResults = data as ScanResult;
      scanResults.scanDate = new Date().toISOString();
      scanResults.imageUrl = photoUrls[0];
      setScanResult(scanResults);

      const { data: scanData } = await supabase.from('compliance_scans')
        .insert({
          user_id: user.id,
          photo_urls: uploadedUrls,
          overall_score: scanResults.overallScore,
          pass_fail_status: scanResults.passFailStatus,
          violations_found: scanResults.violationsFound || 0,
          critical_issues: scanResults.criticalIssues || 0,
          major_issues: scanResults.majorIssues || 0,
          minor_issues: scanResults.minorIssues || 0,
          ai_analysis_raw: scanResults
        })
        .select('id')
        .single();

      if (scanData && scanResults.categories) {
        const violations = scanResults.categories
          .filter(cat => cat.issues.length > 0)
          .flatMap(category =>
            category.issues.map(issue => ({
              scan_id: scanData.id,
              category: category.name,
              severity: category.severity || 'minor',
              description: issue.description,
              remediation: issue.remediation,
              regulation_code: issue.regulationCode,
              photo_reference: issue.photoReference || 'general'
            }))
          );

        if (violations.length > 0) {
          await supabase.from('scan_violations').insert(violations);
        }
      }

    } catch (err: any) {
      console.error('Scan error:', err);
      setError(err.message || 'Failed to complete compliance scan');
    } finally {
      setScanning(false);
    }
  };

  const getStatusIcon = (status: string) => {
    if (status === 'pass') return <CheckCircle className="w-5 h-5 text-green-600" />;
    if (status === 'warning') return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    return <XCircle className="w-5 h-5 text-red-600" />;
  };

  const getStatusColor = (status: string) => {
    if (status === 'pass') return 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-300';
    if (status === 'warning') return 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-300';
    return 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300';
  };

  const getSeverityColor = (severity: string | null) => {
    if (severity === 'critical') return 'bg-red-600 text-white';
    if (severity === 'major') return 'bg-orange-600 text-white';
    if (severity === 'minor') return 'bg-yellow-600 text-white';
    return 'bg-slate-600 text-white';
  };

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <h3 className="font-bold text-blue-900 dark:text-blue-100 mb-3">How It Works</h3>
        <ol className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
          <li className="flex items-start gap-2">
            <span className="font-semibold">1.</span>
            <span>Select the area you want to scan (exterior, interior, storage, etc.)</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-semibold">2.</span>
            <span>Upload a clear photo of that area</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-semibold">3.</span>
            <span>Our AI analyzes the image for health code violations</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-semibold">4.</span>
            <span>Get instant feedback with specific remediation steps</span>
          </li>
        </ol>
      </div>

      {/* Category Selection */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
        <h3 className="font-bold text-slate-900 dark:text-white mb-4">Select Area to Scan</h3>
        <div className="grid md:grid-cols-3 gap-3">
          {uploadCategories.map((category) => (
            <button
              key={category}
              onClick={() => {
                setSelectedCategory(category);
                setScanResult(null);
              }}
              className={`p-4 rounded-lg border-2 transition-colors text-left ${
                selectedCategory === category
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30'
                  : 'border-slate-200 dark:border-slate-700 hover:border-blue-400'
              }`}
            >
              <div className="flex items-center gap-3">
                <Camera className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-slate-900 dark:text-white">{category}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
            <p className="text-red-800 dark:text-red-200 font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Upload Area */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
        <h3 className="font-bold text-slate-900 dark:text-white mb-4">Upload Photo</h3>
        <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-8">
          {previewUrl ? (
            <div className="space-y-4">
              <img
                src={previewUrl}
                alt="Preview"
                className="max-w-full max-h-96 mx-auto rounded-lg shadow-lg"
              />
              <div className="flex gap-3 justify-center">
                <label
                  htmlFor="photo-upload"
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors font-medium"
                >
                  Choose Different Photo
                </label>
                <button
                  onClick={runScan}
                  disabled={scanning}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-slate-400 transition-colors font-medium flex items-center gap-2"
                >
                  {scanning ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Camera className="w-5 h-5" />
                      Run Violation Scan
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <Upload className="w-16 h-16 mx-auto mb-4 text-slate-400" />
              <label
                htmlFor="photo-upload"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors font-medium"
              >
                Select Photo
              </label>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-3">
                JPG, PNG up to 10MB
              </p>
            </div>
          )}
        </div>
        <input
          type="file"
          id="photo-upload"
          className="hidden"
          accept="image/*"
          onChange={handleFileSelect}
        />
      </div>

      {/* Scan Results */}
      {scanResult && (
        <div className="space-y-6">
          {/* Overall Score */}
          <div className={`rounded-lg p-6 ${
            scanResult.overallScore >= 90 ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-300' :
            scanResult.overallScore >= 70 ? 'bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-300' :
            'bg-red-50 dark:bg-red-900/20 border-2 border-red-300'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  Scan Complete: {scanResult.passFailStatus}
                </h3>
                <p className="text-slate-600 dark:text-slate-400">
                  Scanned on {new Date(scanResult.scanDate).toLocaleString()}
                </p>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold text-blue-600 dark:text-blue-400">
                  {scanResult.overallScore}
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">Overall Score</div>
              </div>
            </div>
          </div>

          {/* Category Results */}
          {scanResult.categories.map((category, idx) => (
            <div key={idx} className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  {getStatusIcon(category.status)}
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white">{category.name}</h4>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(category.status)}`}>
                  {category.status.toUpperCase()}
                </span>
              </div>

              {category.issues.length > 0 ? (
                <div className="space-y-4">
                  {category.issues.map((issue, issueIdx) => (
                    <div
                      key={issueIdx}
                      className="border-l-4 border-red-500 pl-4 py-2 bg-red-50 dark:bg-red-900/20 rounded"
                    >
                      {category.severity && (
                        <span className={`inline-block px-2 py-1 rounded text-xs font-bold mb-2 ${getSeverityColor(category.severity)}`}>
                          {category.severity.toUpperCase()}
                        </span>
                      )}
                      <p className="font-semibold text-slate-900 dark:text-white mb-2">
                        ⚠️ {issue.description}
                      </p>
                      <p className="text-sm text-slate-700 dark:text-slate-300 mb-2">
                        <strong>Fix:</strong> {issue.remediation}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Regulation: {issue.regulationCode}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">No violations detected in this category</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
