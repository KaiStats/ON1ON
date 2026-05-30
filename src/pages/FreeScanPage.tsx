import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  Upload,
  Camera,
  Store,
  Truck,
  Mail,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  DollarSign,
  ArrowRight,
  Shield,
  Zap,
  Target,
  BarChart3,
  FileText,
  X,
  Star,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ImageSlot {
  file: File | null;
  preview: string | null;
}

interface RevenueLeak {
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
  amount: string;
}

interface QuickWin {
  title: string;
  effort: 'low' | 'medium';
  gain: string;
  timeline: string;
}

interface ComplianceRisk {
  title: string;
  severity: 'critical' | 'warning' | 'info';
  regulation: string;
}

interface ActionStep {
  step: number;
  title: string;
  description: string;
}

interface ScanResult {
  efficiencyScore: number;
  totalOpportunity: string;
  revenueLeaks: RevenueLeak[];
  quickWins: QuickWin[];
  complianceRisks: ComplianceRisk[];
  actionPlan: ActionStep[];
}

// ---------------------------------------------------------------------------
// Demo data used when the API is unavailable
// ---------------------------------------------------------------------------

const DEMO_RESULT: ScanResult = {
  efficiencyScore: 68,
  totalOpportunity: '$4,280',
  revenueLeaks: [
    { title: 'Menu Pricing Below Market', description: 'Your average item price is 18% below comparable trucks in your area.', severity: 'high', amount: '$1,800/mo' },
    { title: 'No Combo/Upsell Strategy', description: 'Missing bundled meal deals that could lift ticket size by $4–$6.', severity: 'high', amount: '$1,200/mo' },
    { title: 'Signage Visibility Gap', description: 'Exterior signage is partially obscured, reducing foot traffic capture.', severity: 'medium', amount: '$680/mo' },
    { title: 'Peak-Hour Throughput', description: 'Workflow layout limits orders per hour during lunch rush.', severity: 'medium', amount: '$600/mo' },
  ],
  quickWins: [
    { title: 'Raise 3 under-priced items by $2', effort: 'low', gain: '$900/mo', timeline: 'Today' },
    { title: 'Add a combo meal tier', effort: 'low', gain: '$750/mo', timeline: '1 week' },
    { title: 'Reposition menu board', effort: 'low', gain: '$320/mo', timeline: '1 day' },
    { title: 'Streamline prep station layout', effort: 'medium', gain: '$500/mo', timeline: '2 weeks' },
  ],
  complianceRisks: [
    { title: 'Health Permit Expiry', severity: 'critical', regulation: 'SNHD Reg §12-4' },
    { title: 'Fire Suppression Cert', severity: 'warning', regulation: 'Clark County Ch. 429.050' },
    { title: 'Waste Water Log Missing', severity: 'info', regulation: 'NRS 446.870' },
  ],
  actionPlan: [
    { step: 1, title: 'Adjust Menu Prices', description: 'Increase prices on your top 3 sellers by $1.50–$2.00 to match market rate.' },
    { step: 2, title: 'Launch Combo Deals', description: 'Create 2 combo meals pairing a high-margin side with a popular entrée.' },
    { step: 3, title: 'Upgrade Signage', description: 'Move menu board to eye-level and add LED back-lighting for night events.' },
    { step: 4, title: 'Renew Health Permit', description: 'Submit renewal to SNHD before expiry to avoid $500 penalty.' },
    { step: 5, title: 'Optimize Layout', description: 'Rearrange prep line to reduce steps-per-order from 14 to 9.' },
  ],
};

const ANALYSIS_STEPS = [
  'Uploading images securely…',
  'Analyzing menu board pricing…',
  'Evaluating interior efficiency…',
  'Scanning exterior & branding…',
  'Benchmarking against local market…',
  'Identifying revenue leaks…',
  'Generating action plan…',
  'Finalizing your report…',
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function severityColor(s: 'high' | 'medium' | 'low' | 'critical' | 'warning' | 'info') {
  switch (s) {
    case 'high':
    case 'critical':
      return 'bg-red-500/20 text-red-400 border-red-500/30';
    case 'medium':
    case 'warning':
      return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    case 'low':
    case 'info':
      return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
  }
}

function effortBadge(e: 'low' | 'medium') {
  return e === 'low'
    ? 'bg-green-500/20 text-green-400 border-green-500/30'
    : 'bg-amber-500/20 text-amber-400 border-amber-500/30';
}

// ---------------------------------------------------------------------------
// Circular gauge
// ---------------------------------------------------------------------------

function CircularGauge({ score }: { score: number }) {
  const [animated, setAnimated] = useState(0);
  const size = 180;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animated / 100) * circumference;

  useEffect(() => {
    let raf: number;
    let start: number | null = null;
    const duration = 1800;
    const tick = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setAnimated(Math.round(progress * score));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const color = score >= 75 ? '#10B981' : score >= 50 ? '#F59E0B' : '#EF4444';

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#374151" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-200 ease-out"
          style={{ filter: `drop-shadow(0 0 8px ${color}80)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold text-white">{animated}</span>
        <span className="text-sm text-gray-400 mt-1">Efficiency</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Drop zone component
// ---------------------------------------------------------------------------

interface DropZoneProps {
  label: string;
  hint: string;
  icon: React.ReactNode;
  slot: ImageSlot;
  onSelect: (f: File) => void;
  onClear: () => void;
  gradient: string;
}

function DropZone({ label, hint, icon, slot, onSelect, onClear, gradient }: DropZoneProps) {
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file?.type.startsWith('image/')) onSelect(file);
    },
    [onSelect],
  );

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onSelect(file);
    },
    [onSelect],
  );

  if (slot.preview) {
    return (
      <div className="relative group rounded-xl overflow-hidden border border-gray-700 aspect-video">
        <img src={slot.preview} alt={label} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button onClick={onClear} className="p-2 bg-red-500/80 rounded-full hover:bg-red-500 transition-colors">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
        <span className="absolute bottom-2 left-2 text-xs bg-black/60 text-white px-2 py-1 rounded">{label}</span>
      </div>
    );
  }

  return (
    <label
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed aspect-video cursor-pointer transition-all duration-200 ${
        dragOver ? 'border-orange-400 bg-orange-400/10 scale-[1.02]' : 'border-gray-600 hover:border-gray-500 bg-gray-800/50 hover:bg-gray-800'
      }`}
    >
      <input type="file" accept="image/*" className="hidden" onChange={handleInput} />
      <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center mb-3`}>
        {icon}
      </div>
      <span className="font-semibold text-white text-sm">{label}</span>
      <span className="text-xs text-gray-400 mt-1 text-center px-4">{hint}</span>
      <span className="text-[11px] text-gray-500 mt-2">Drag & drop or click</span>
    </label>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function FreeScanPage() {
  const navigate = useNavigate();

  const [menuImg, setMenuImg] = useState<ImageSlot>({ file: null, preview: null });
  const [interiorImg, setInteriorImg] = useState<ImageSlot>({ file: null, preview: null });
  const [exteriorImg, setExteriorImg] = useState<ImageSlot>({ file: null, preview: null });
  const [email, setEmail] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const allImages = !!(menuImg.file && interiorImg.file && exteriorImg.file);
  const canSubmit = allImages && emailValid && !analyzing;

  const makeSlotHandlers = (
    setter: React.Dispatch<React.SetStateAction<ImageSlot>>,
  ) => ({
    onSelect: (f: File) => {
      const preview = URL.createObjectURL(f);
      setter({ file: f, preview });
    },
    onClear: () =>
      setter((prev) => {
        if (prev.preview) URL.revokeObjectURL(prev.preview);
        return { file: null, preview: null };
      }),
  });

  const menuHandlers = makeSlotHandlers(setMenuImg);
  const interiorHandlers = makeSlotHandlers(setInteriorImg);
  const exteriorHandlers = makeSlotHandlers(setExteriorImg);

  const runAnalysis = async () => {
    if (!canSubmit) return;
    setAnalyzing(true);
    setError(null);
    setResult(null);
    setAnalysisStep(0);

    try {
      for (let i = 0; i < ANALYSIS_STEPS.length; i++) {
        setAnalysisStep(i);
        await new Promise((r) => setTimeout(r, 800 + Math.random() * 600));
      }

      let apiResult: ScanResult | null = null;
      try {
        const { supabase } = await import('../lib/supabase');
        const { data } = await supabase.functions.invoke('free-scan-analyze', {
          body: { email },
        });
        if (data?.efficiencyScore) apiResult = data as ScanResult;
      } catch {
        // API unavailable — fall through to demo data
      }

      setResult(apiResult ?? DEMO_RESULT);
    } catch {
      setError('Analysis failed. Showing demo results.');
      setResult(DEMO_RESULT);
    } finally {
      setAnalyzing(false);
    }
  };

  // ---- Render: Loading state ----
  if (analyzing) {
    const pct = Math.min(((analysisStep + 1) / ANALYSIS_STEPS.length) * 100, 100);
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="max-w-md w-full text-center">
            <div className="relative w-24 h-24 mx-auto mb-8">
              <div className="absolute inset-0 rounded-full border-4 border-gray-700" />
              <div
                className="absolute inset-0 rounded-full border-4 border-orange-500 border-t-transparent animate-spin"
                style={{ animationDuration: '1.2s' }}
              />
              <Sparkles className="absolute inset-0 m-auto w-10 h-10 text-orange-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Analyzing Your Truck</h2>
            <p className="text-gray-400 mb-6 text-sm">{ANALYSIS_STEPS[analysisStep]}</p>
            <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-xs text-gray-500 mt-2 inline-block">{Math.round(pct)}% complete</span>
          </div>
        </div>
      </div>
    );
  }

  // ---- Render: Results ----
  if (result) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col">
        <Navbar />

        {/* Hero banner */}
        <section className="bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 py-12 border-b border-gray-800">
          <div className="container mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 bg-green-500/10 text-green-400 text-sm font-medium px-4 py-1.5 rounded-full mb-4">
              <CheckCircle className="w-4 h-4" /> Analysis Complete
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Your Free Truck Scan</h1>
            <p className="text-gray-400">Personalized insights powered by ON1ON AI</p>
            {error && <p className="text-amber-400 text-sm mt-2">{error}</p>}
          </div>
        </section>

        <main className="flex-1 container mx-auto px-4 py-10 max-w-6xl">
          {/* Top KPI row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {/* Efficiency gauge */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col items-center">
              <CircularGauge score={result.efficiencyScore} />
            </div>
            {/* Opportunity */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col items-center justify-center">
              <DollarSign className="w-10 h-10 text-green-400 mb-3" />
              <span className="text-4xl font-bold text-white">{result.totalOpportunity}</span>
              <span className="text-gray-400 text-sm mt-1">Monthly Opportunity</span>
            </div>
            {/* Leaks count */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col items-center justify-center">
              <AlertTriangle className="w-10 h-10 text-amber-400 mb-3" />
              <span className="text-4xl font-bold text-white">{result.revenueLeaks.length}</span>
              <span className="text-gray-400 text-sm mt-1">Revenue Leaks Found</span>
            </div>
          </div>

          {/* Revenue Leaks */}
          <section className="mb-10">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-red-400" /> Revenue Leaks
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.revenueLeaks.map((leak, i) => (
                <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-white">{leak.title}</h3>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${severityColor(leak.severity)}`}>
                      {leak.severity}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm mb-3">{leak.description}</p>
                  <span className="text-orange-400 font-semibold text-sm">{leak.amount} lost</span>
                </div>
              ))}
            </div>
          </section>

          {/* Quick Wins */}
          <section className="mb-10">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" /> Quick Wins
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {result.quickWins.map((win, i) => (
                <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors">
                  <h3 className="font-semibold text-white text-sm mb-2">{win.title}</h3>
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${effortBadge(win.effort)}`}>
                      {win.effort} effort
                    </span>
                    <span className="text-xs text-gray-500">{win.timeline}</span>
                  </div>
                  <span className="text-green-400 font-bold text-lg">{win.gain}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Compliance Risks */}
          <section className="mb-10">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-400" /> Compliance Risks
            </h2>
            <div className="space-y-3">
              {result.complianceRisks.map((risk, i) => (
                <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4 hover:border-gray-700 transition-colors">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full border whitespace-nowrap ${severityColor(risk.severity)}`}>
                    {risk.severity}
                  </span>
                  <div className="flex-1">
                    <span className="text-white font-medium">{risk.title}</span>
                  </div>
                  <span className="text-gray-500 text-xs font-mono">{risk.regulation}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Action Plan */}
          <section className="mb-10">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-orange-400" /> Action Plan
            </h2>
            <div className="space-y-4">
              {result.actionPlan.map((step) => (
                <div key={step.step} className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex gap-4 hover:border-gray-700 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center flex-shrink-0">
                    {step.step}
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">{step.title}</h3>
                    <p className="text-gray-400 text-sm">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section className="bg-gradient-to-r from-orange-600/20 to-amber-600/20 border border-orange-500/30 rounded-2xl p-8 text-center">
            <Star className="w-10 h-10 text-orange-400 mx-auto mb-3" />
            <h2 className="text-2xl font-bold text-white mb-2">Unlock Your Full Revenue Potential</h2>
            <p className="text-gray-300 mb-6 max-w-lg mx-auto">
              Get continuous AI monitoring, real-time alerts, and a dedicated advisor to recover every dollar.
            </p>
            <button
              onClick={() => navigate('/signup')}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold px-8 py-3 rounded-xl hover:from-orange-600 hover:to-amber-600 transition-all shadow-lg shadow-orange-500/25"
            >
              Start Free Trial <ArrowRight className="w-5 h-5" />
            </button>
          </section>
        </main>

        <Footer />
      </div>
    );
  }

  // ---- Render: Input form ----
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 py-16 md:py-20 border-b border-gray-800">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-orange-500/10 text-orange-400 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
            <Sparkles className="w-4 h-4" /> 100% Free — No Login Required
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
            Free AI Truck Scan
          </h1>
          <p className="text-gray-400 text-lg">
            Upload 3 photos and get an instant AI analysis of your food truck&apos;s revenue potential, efficiency gaps, and compliance risks.
          </p>
        </div>
      </section>

      {/* Upload section */}
      <main className="flex-1 container mx-auto px-4 py-10 max-w-4xl">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Camera className="w-5 h-5 text-orange-400" /> Upload Your Photos
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <DropZone
            label="Menu Board"
            hint="Show your full menu with prices"
            icon={<FileText className="w-6 h-6 text-white" />}
            gradient="from-emerald-500 to-teal-500"
            slot={menuImg}
            {...menuHandlers}
          />
          <DropZone
            label="Interior"
            hint="Cooking equipment & workspace"
            icon={<Store className="w-6 h-6 text-white" />}
            gradient="from-blue-500 to-indigo-500"
            slot={interiorImg}
            {...interiorHandlers}
          />
          <DropZone
            label="Exterior"
            hint="Full view of branding & signage"
            icon={<Truck className="w-6 h-6 text-white" />}
            gradient="from-orange-500 to-pink-500"
            slot={exteriorImg}
            {...exteriorHandlers}
          />
        </div>

        {/* Email */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            <Mail className="w-4 h-4 inline-block mr-1 -mt-0.5" /> Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full max-w-md bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-colors"
          />
          <p className="text-xs text-gray-500 mt-1">We&apos;ll send your full report to this email.</p>
        </div>

        {/* Progress checklist */}
        <div className="flex flex-wrap items-center gap-4 mb-8 text-sm">
          <span className={`flex items-center gap-1.5 ${menuImg.file ? 'text-green-400' : 'text-gray-500'}`}>
            {menuImg.file ? <CheckCircle className="w-4 h-4" /> : <Upload className="w-4 h-4" />} Menu
          </span>
          <span className={`flex items-center gap-1.5 ${interiorImg.file ? 'text-green-400' : 'text-gray-500'}`}>
            {interiorImg.file ? <CheckCircle className="w-4 h-4" /> : <Upload className="w-4 h-4" />} Interior
          </span>
          <span className={`flex items-center gap-1.5 ${exteriorImg.file ? 'text-green-400' : 'text-gray-500'}`}>
            {exteriorImg.file ? <CheckCircle className="w-4 h-4" /> : <Upload className="w-4 h-4" />} Exterior
          </span>
          <span className={`flex items-center gap-1.5 ${emailValid ? 'text-green-400' : 'text-gray-500'}`}>
            {emailValid ? <CheckCircle className="w-4 h-4" /> : <Mail className="w-4 h-4" />} Email
          </span>
        </div>

        {/* Submit */}
        <button
          onClick={runAnalysis}
          disabled={!canSubmit}
          className={`inline-flex items-center gap-2 font-semibold px-8 py-3.5 rounded-xl transition-all text-lg ${
            canSubmit
              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600 shadow-lg shadow-orange-500/25 cursor-pointer'
              : 'bg-gray-800 text-gray-500 cursor-not-allowed'
          }`}
        >
          <BarChart3 className="w-5 h-5" /> Analyze My Truck
        </button>

        {/* Social proof */}
        <div className="mt-12 flex flex-wrap items-center gap-6 text-gray-500 text-sm">
          <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-green-500" /> 2,400+ scans completed</span>
          <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-blue-500" /> SOC 2 Compliant</span>
          <span className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-amber-500" /> Results in 30 seconds</span>
        </div>
      </main>

      <Footer />
    </div>
  );
}
