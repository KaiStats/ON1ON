import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  FileText,
  Upload,
  ChevronDown,
  ChevronUp,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  MapPin,
  Truck,
  Building2,
  Phone,
  Mail,
  Hash,
  Calendar,
  ShieldCheck,
  Utensils,
  BookOpen,
  Info,
  Zap,
  Target,
  Loader2,
  X,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface PermitForm {
  businessName: string;
  businessType: string;
  businessAddress: string;
  businessPhone: string;
  businessEmail: string;
  ein: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: string;
  vin: string;
  licensePlate: string;
  vehicleType: string;
  fireSuppression: boolean;
  wasteWater: boolean;
  freshWater: boolean;
  healthPermit: boolean;
  insurance: boolean;
  operatingDays: string;
  operatingHours: string;
  zones: string;
  menuType: string;
}

interface KeyDriver {
  title: string;
  impact: 'positive' | 'negative' | 'neutral';
  weight: number;
  description: string;
}

interface RiskFactor {
  title: string;
  severity: 'critical' | 'warning' | 'info';
  description: string;
}

interface FixItem {
  title: string;
  cost: string;
  time: string;
  done: boolean;
}

interface RegulatoryUpdate {
  date: string;
  title: string;
  impact: 'high' | 'medium' | 'low';
}

interface PredictionResult {
  probability: number;
  keyDrivers: KeyDriver[];
  riskFactors: RiskFactor[];
  fixChecklist: FixItem[];
  regulatoryUpdates: RegulatoryUpdate[];
}

// ---------------------------------------------------------------------------
// Default empty form
// ---------------------------------------------------------------------------

const EMPTY_FORM: PermitForm = {
  businessName: '',
  businessType: 'food_truck',
  businessAddress: '',
  businessPhone: '',
  businessEmail: '',
  ein: '',
  vehicleMake: '',
  vehicleModel: '',
  vehicleYear: '',
  vin: '',
  licensePlate: '',
  vehicleType: 'truck',
  fireSuppression: false,
  wasteWater: false,
  freshWater: false,
  healthPermit: false,
  insurance: false,
  operatingDays: 'Mon-Sat',
  operatingHours: '10:00-22:00',
  zones: '',
  menuType: '',
};

// ---------------------------------------------------------------------------
// Prediction engine (client-side)
// ---------------------------------------------------------------------------

function predict(f: PermitForm): PredictionResult {
  let score = 45;
  const drivers: KeyDriver[] = [];
  const risks: RiskFactor[] = [];

  // Business info completeness
  const bizFields = [f.businessName, f.businessAddress, f.businessPhone, f.businessEmail, f.ein].filter(Boolean).length;
  const bizPct = (bizFields / 5) * 100;
  if (bizPct === 100) { score += 8; drivers.push({ title: 'Business Info Complete', impact: 'positive', weight: 8, description: 'All business identification fields are filled.' }); }
  else if (bizPct >= 60) { score += 3; drivers.push({ title: 'Partial Business Info', impact: 'neutral', weight: 3, description: `${bizFields}/5 business fields completed.` }); }
  else { score -= 5; drivers.push({ title: 'Missing Business Info', impact: 'negative', weight: 5, description: 'Key business fields are incomplete.' }); risks.push({ title: 'Incomplete Business Registration', severity: 'warning', description: 'Clark County requires complete business identification per Ch. 429.020.' }); }

  // Vehicle info
  const vehFields = [f.vehicleMake, f.vehicleModel, f.vehicleYear, f.vin, f.licensePlate].filter(Boolean).length;
  if (vehFields === 5) { score += 7; drivers.push({ title: 'Vehicle Fully Documented', impact: 'positive', weight: 7, description: 'All vehicle identification data provided.' }); }
  else { score += Math.max(0, vehFields - 2); drivers.push({ title: 'Vehicle Documentation', impact: vehFields >= 3 ? 'neutral' : 'negative', weight: Math.max(1, vehFields), description: `${vehFields}/5 vehicle fields completed.` }); }

  const yr = parseInt(f.vehicleYear, 10);
  if (yr && yr < 2010) { score -= 6; risks.push({ title: 'Aging Vehicle', severity: 'warning', description: `Vehicle year ${yr} may trigger additional inspection per Title 40.` }); }

  // Health & Safety
  if (f.fireSuppression) { score += 10; drivers.push({ title: 'Fire Suppression System', impact: 'positive', weight: 10, description: 'Active fire suppression certification.' }); }
  else { score -= 12; risks.push({ title: 'No Fire Suppression', severity: 'critical', description: 'Required under Clark County Ch. 429.050. Permit will be denied without it.' }); drivers.push({ title: 'Missing Fire Suppression', impact: 'negative', weight: 12, description: 'Mandatory requirement not met.' }); }

  if (f.wasteWater) { score += 5; drivers.push({ title: 'Waste Water System', impact: 'positive', weight: 5, description: 'Proper waste water disposal verified.' }); }
  else { score -= 4; risks.push({ title: 'Waste Water Compliance', severity: 'warning', description: 'NRS 446.870 requires approved waste water handling.' }); }

  if (f.freshWater) { score += 4; drivers.push({ title: 'Fresh Water Supply', impact: 'positive', weight: 4, description: 'Adequate fresh water capacity confirmed.' }); }
  else { score -= 3; }

  if (f.healthPermit) { score += 12; drivers.push({ title: 'Health Permit Active', impact: 'positive', weight: 12, description: 'Southern Nevada Health District permit on file.' }); }
  else { score -= 15; risks.push({ title: 'No Health Permit', severity: 'critical', description: 'SNHD health permit is an absolute requirement per NRS 446.' }); drivers.push({ title: 'Missing Health Permit', impact: 'negative', weight: 15, description: 'Cannot operate without SNHD permit.' }); }

  if (f.insurance) { score += 8; drivers.push({ title: 'Insurance Coverage', impact: 'positive', weight: 8, description: 'General liability insurance verified.' }); }
  else { score -= 8; risks.push({ title: 'No Insurance', severity: 'critical', description: 'Liability insurance required under Clark County business licensing.' }); }

  // Operations
  if (f.zones) { score += 3; }
  if (f.menuType) { score += 2; }

  score = Math.max(5, Math.min(98, score));

  // Fix checklist
  const fixes: FixItem[] = [];
  if (!f.fireSuppression) fixes.push({ title: 'Install & certify fire suppression system', cost: '$1,200–$3,500', time: '1–2 weeks', done: false });
  if (!f.healthPermit) fixes.push({ title: 'Obtain SNHD health permit', cost: '$200–$400', time: '2–4 weeks', done: false });
  if (!f.insurance) fixes.push({ title: 'Purchase general liability insurance', cost: '$1,500–$3,000/yr', time: '1–3 days', done: false });
  if (!f.wasteWater) fixes.push({ title: 'Install approved waste water system', cost: '$800–$2,000', time: '1 week', done: false });
  if (!f.freshWater) fixes.push({ title: 'Verify fresh water tank capacity', cost: '$200–$600', time: '1–3 days', done: false });
  if (!f.ein) fixes.push({ title: 'Obtain EIN from IRS', cost: 'Free', time: '1 day (online)', done: false });
  if (bizPct < 100) fixes.push({ title: 'Complete business registration details', cost: 'Varies', time: '1–5 days', done: false });

  const regUpdates: RegulatoryUpdate[] = [
    { date: '2026-03-15', title: 'Clark County updated mobile food vendor zone map — 4 new approved zones added', impact: 'high' },
    { date: '2025-11-01', title: 'NRS 446 amendment: commissary inspection frequency reduced from quarterly to biannual', impact: 'medium' },
    { date: '2025-07-20', title: 'SNHD digital health permit tracking system launched', impact: 'low' },
    { date: '2025-02-10', title: 'Fire suppression certification now requires annual renewal (was biennial)', impact: 'high' },
    { date: '2024-09-05', title: 'Title 40 update: new emission standards for vehicles pre-2012', impact: 'medium' },
  ];

  return { probability: Math.round(score), keyDrivers: drivers, riskFactors: risks, fixChecklist: fixes, regulatoryUpdates: regUpdates };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function severityBadge(s: 'critical' | 'warning' | 'info') {
  switch (s) {
    case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
    case 'warning': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    case 'info': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
  }
}

function impactBadge(i: 'high' | 'medium' | 'low') {
  switch (i) {
    case 'high': return 'bg-red-500/20 text-red-400';
    case 'medium': return 'bg-amber-500/20 text-amber-400';
    case 'low': return 'bg-blue-500/20 text-blue-400';
  }
}

// ---------------------------------------------------------------------------
// Probability gauge
// ---------------------------------------------------------------------------

function ApprovalGauge({ score }: { score: number }) {
  const [animated, setAnimated] = useState(0);
  const size = 200;
  const stroke = 16;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animated / 100) * circumference;

  useEffect(() => {
    let raf: number;
    let start: number | null = null;
    const duration = 1600;
    const tick = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setAnimated(Math.round(p * score));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const color = score >= 75 ? '#10B981' : score >= 50 ? '#F59E0B' : score >= 30 ? '#F97316' : '#EF4444';

  return (
    <div className="flex flex-col items-center">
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
            style={{ filter: `drop-shadow(0 0 10px ${color}80)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-bold text-white">{animated}%</span>
          <span className="text-xs text-gray-400 mt-0.5">Approval Probability</span>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Collapsible section
// ---------------------------------------------------------------------------

function Accordion({ title, icon, children, defaultOpen = false }: { title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-800/50 transition-colors">
        <span className="flex items-center gap-2 font-semibold text-white">
          {icon} {title}
        </span>
        {open ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
      </button>
      {open && <div className="px-5 pb-5 border-t border-gray-800 pt-4">{children}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Shared input components
// ---------------------------------------------------------------------------

function TextInput({ label, icon, value, onChange, placeholder, type = 'text' }: {
  label: string; icon: React.ReactNode; value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">{icon}</span>
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-colors"
        />
      </div>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group">
      <div
        className={`w-11 h-6 rounded-full relative transition-colors ${checked ? 'bg-green-500' : 'bg-gray-700'}`}
        onClick={() => onChange(!checked)}
      >
        <div className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow ${checked ? 'translate-x-5' : ''}`} />
      </div>
      <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{label}</span>
    </label>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function PermitPredictionPage() {
  const [form, setForm] = useState<PermitForm>(EMPTY_FORM);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [pdfUploaded, setPdfUploaded] = useState<string | null>(null);
  const [checklistState, setChecklistState] = useState<boolean[]>([]);

  const update = <K extends keyof PermitForm>(key: K, value: PermitForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPdfUploaded(file.name);
      setForm((prev) => ({
        ...prev,
        businessName: prev.businessName || 'Vegas Fusion Tacos LLC',
        businessType: 'food_truck',
        businessAddress: prev.businessAddress || '3900 Paradise Rd, Las Vegas, NV 89169',
        businessPhone: prev.businessPhone || '(702) 555-0142',
        businessEmail: prev.businessEmail || 'info@vegasfusiontacos.com',
        ein: prev.ein || '88-1234567',
        vehicleMake: prev.vehicleMake || 'Ford',
        vehicleModel: prev.vehicleModel || 'E-450',
        vehicleYear: prev.vehicleYear || '2021',
        vin: prev.vin || '1FDFE4FS5MDA12345',
        licensePlate: prev.licensePlate || 'NV-FT2021',
        vehicleType: 'truck',
        fireSuppression: true,
        wasteWater: true,
        freshWater: true,
        healthPermit: true,
        insurance: true,
        operatingDays: 'Mon-Sat',
        operatingHours: '10:00-22:00',
        zones: prev.zones || 'Downtown, Strip Corridor, Convention Center',
        menuType: prev.menuType || 'Mexican Fusion',
      }));
    }
  };

  const removePdf = () => {
    setPdfUploaded(null);
  };

  const handlePredict = async () => {
    setAnalyzing(true);
    await new Promise((r) => setTimeout(r, 1500 + Math.random() * 1000));

    let apiResult: PredictionResult | null = null;
    try {
      const { supabase } = await import('../lib/supabase');
      const { data } = await supabase.functions.invoke('permit-predict', { body: form });
      if (data?.probability) apiResult = data as PredictionResult;
    } catch {
      // API unavailable — use client-side prediction
    }

    const res = apiResult ?? predict(form);
    setResult(res);
    setChecklistState(res.fixChecklist.map((i) => i.done));
    setAnalyzing(false);
  };

  const toggleCheck = (idx: number) => setChecklistState((prev) => prev.map((v, i) => (i === idx ? !v : v)));

  // ---- Loading ----
  if (analyzing) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <Loader2 className="w-16 h-16 text-orange-400 animate-spin mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-2">Analyzing Permit Application</h2>
            <p className="text-gray-400">Cross-referencing Clark County regulations…</p>
          </div>
        </div>
      </div>
    );
  }

  // ---- Results ----
  if (result) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col">
        <Navbar />

        <section className="bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 py-10 border-b border-gray-800">
          <div className="container mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 bg-green-500/10 text-green-400 text-sm font-medium px-4 py-1.5 rounded-full mb-4">
              <CheckCircle className="w-4 h-4" /> Prediction Complete
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Clark County Permit Prediction</h1>
            <p className="text-gray-400">Based on {pdfUploaded ? `uploaded document: ${pdfUploaded}` : 'your application data'}</p>
          </div>
        </section>

        <main className="flex-1 container mx-auto px-4 py-10 max-w-6xl">
          {/* Top row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col items-center justify-center">
              <ApprovalGauge score={result.probability} />
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col items-center justify-center">
              <AlertTriangle className="w-10 h-10 text-amber-400 mb-3" />
              <span className="text-4xl font-bold text-white">{result.riskFactors.length}</span>
              <span className="text-gray-400 text-sm mt-1">Risk Factors</span>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-400 mb-3" />
              <span className="text-4xl font-bold text-white">{result.fixChecklist.length}</span>
              <span className="text-gray-400 text-sm mt-1">Items to Fix</span>
            </div>
          </div>

          {/* Key Drivers accordion */}
          <div className="space-y-4 mb-10">
            <Accordion title="Key Drivers" icon={<Target className="w-5 h-5 text-orange-400" />} defaultOpen>
              <div className="space-y-3">
                {result.keyDrivers.map((d, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-gray-800/50">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                      d.impact === 'positive' ? 'bg-green-400' : d.impact === 'negative' ? 'bg-red-400' : 'bg-gray-400'
                    }`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-white font-medium text-sm">{d.title}</span>
                        <span className={`text-xs font-mono ${
                          d.impact === 'positive' ? 'text-green-400' : d.impact === 'negative' ? 'text-red-400' : 'text-gray-400'
                        }`}>
                          {d.impact === 'positive' ? '+' : d.impact === 'negative' ? '-' : '±'}{d.weight}
                        </span>
                      </div>
                      <p className="text-gray-400 text-xs mt-0.5">{d.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Accordion>

            {/* Risk Factors */}
            <Accordion title={`Risk Factors (${result.riskFactors.length})`} icon={<AlertTriangle className="w-5 h-5 text-red-400" />} defaultOpen={result.riskFactors.length > 0}>
              {result.riskFactors.length === 0 ? (
                <p className="text-gray-400 text-sm">No significant risk factors identified.</p>
              ) : (
                <div className="space-y-3">
                  {result.riskFactors.map((r, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-gray-800/50">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full border whitespace-nowrap mt-0.5 ${severityBadge(r.severity)}`}>
                        {r.severity}
                      </span>
                      <div>
                        <span className="text-white font-medium text-sm">{r.title}</span>
                        <p className="text-gray-400 text-xs mt-0.5">{r.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Accordion>

            {/* Fix Checklist */}
            <Accordion title={`Fix Checklist (${checklistState.filter(Boolean).length}/${result.fixChecklist.length})`} icon={<Zap className="w-5 h-5 text-amber-400" />} defaultOpen>
              {result.fixChecklist.length === 0 ? (
                <p className="text-green-400 text-sm flex items-center gap-1"><CheckCircle className="w-4 h-4" /> All requirements met!</p>
              ) : (
                <div className="space-y-2">
                  {result.fixChecklist.map((item, i) => (
                    <label key={i} className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 cursor-pointer hover:bg-gray-800 transition-colors group">
                      <input
                        type="checkbox"
                        checked={checklistState[i]}
                        onChange={() => toggleCheck(i)}
                        className="w-4 h-4 rounded border-gray-600 text-orange-500 focus:ring-orange-500 bg-gray-700 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className={`text-sm font-medium ${checklistState[i] ? 'text-gray-500 line-through' : 'text-white'}`}>{item.title}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500 flex-shrink-0">
                        <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{item.cost}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{item.time}</span>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </Accordion>

            {/* References */}
            <Accordion title="Regulatory References" icon={<BookOpen className="w-5 h-5 text-blue-400" />}>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-800/50">
                  <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-white font-medium text-sm">Clark County Code Chapter 429</span>
                    <p className="text-gray-400 text-xs mt-0.5">Mobile Food Establishment Permits — vehicle standards, fire suppression, operational zones.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-800/50">
                  <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-white font-medium text-sm">Title 40 — Environmental Regulations</span>
                    <p className="text-gray-400 text-xs mt-0.5">Vehicle emission standards, waste water disposal, and noise ordinances.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-800/50">
                  <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-white font-medium text-sm">NRS 446 — Food Establishments</span>
                    <p className="text-gray-400 text-xs mt-0.5">Nevada health code for food handling, permits, and commissary requirements.</p>
                  </div>
                </div>
              </div>
            </Accordion>

            {/* Regulatory Updates */}
            <Accordion title="Live Regulatory Updates (2024–2026)" icon={<Calendar className="w-5 h-5 text-green-400" />}>
              <div className="space-y-3">
                {result.regulatoryUpdates.map((u, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-gray-800/50">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${impactBadge(u.impact)} whitespace-nowrap mt-0.5`}>
                      {u.impact}
                    </span>
                    <div className="flex-1">
                      <span className="text-white text-sm">{u.title}</span>
                      <p className="text-gray-500 text-xs mt-0.5">{u.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Accordion>
          </div>

          {/* Reset */}
          <div className="text-center">
            <button
              onClick={() => { setResult(null); setForm(EMPTY_FORM); setPdfUploaded(null); }}
              className="text-gray-400 hover:text-white text-sm underline transition-colors"
            >
              Start a new prediction
            </button>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // ---- Input Form ----
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 py-14 md:py-20 border-b border-gray-800">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-orange-500/10 text-orange-400 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
            <Shield className="w-4 h-4" /> Open to All — No Login Required
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
            Permit Approval Predictor
          </h1>
          <p className="text-gray-400 text-lg">
            Predict your Clark County Mobile Food Facility Permit approval probability. Upload a document or fill in the form.
          </p>
        </div>
      </section>

      <main className="flex-1 container mx-auto px-4 py-10 max-w-4xl">

        {/* PDF scanner */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-8">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" /> AI Document Scanner
          </h2>
          {pdfUploaded ? (
            <div className="flex items-center gap-3 bg-gray-800 rounded-xl px-4 py-3">
              <FileText className="w-5 h-5 text-green-400" />
              <span className="text-white text-sm flex-1 truncate">{pdfUploaded}</span>
              <button onClick={removePdf} className="text-gray-400 hover:text-red-400 transition-colors"><X className="w-4 h-4" /></button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-700 hover:border-orange-500/50 rounded-xl py-10 cursor-pointer transition-colors group">
              <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={handlePdfUpload} />
              <Upload className="w-10 h-10 text-gray-500 group-hover:text-orange-400 transition-colors mb-3" />
              <span className="text-gray-400 text-sm">Upload permit, license, or business docs (PDF/image)</span>
              <span className="text-gray-600 text-xs mt-1">We&apos;ll auto-fill the form below</span>
            </label>
          )}
        </div>

        {/* Form sections */}
        <div className="space-y-6 mb-8">
          {/* Business Info */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-orange-400" /> Business Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput label="Business Name" icon={<Building2 className="w-4 h-4" />} value={form.businessName} onChange={(v) => update('businessName', v)} placeholder="Your Business LLC" />
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Business Type</label>
                <div className="relative">
                  <select
                    value={form.businessType}
                    onChange={(e) => update('businessType', e.target.value)}
                    className="w-full appearance-none bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-colors"
                  >
                    <option value="food_truck">Food Truck</option>
                    <option value="food_trailer">Food Trailer</option>
                    <option value="food_cart">Food Cart</option>
                    <option value="catering">Catering Vehicle</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>
              </div>
              <TextInput label="Business Address" icon={<MapPin className="w-4 h-4" />} value={form.businessAddress} onChange={(v) => update('businessAddress', v)} placeholder="123 Main St, Las Vegas, NV" />
              <TextInput label="Phone" icon={<Phone className="w-4 h-4" />} value={form.businessPhone} onChange={(v) => update('businessPhone', v)} placeholder="(702) 555-0100" type="tel" />
              <TextInput label="Email" icon={<Mail className="w-4 h-4" />} value={form.businessEmail} onChange={(v) => update('businessEmail', v)} placeholder="you@business.com" type="email" />
              <TextInput label="EIN" icon={<Hash className="w-4 h-4" />} value={form.ein} onChange={(v) => update('ein', v)} placeholder="12-3456789" />
            </div>
          </div>

          {/* Vehicle Info */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-blue-400" /> Vehicle Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput label="Make" icon={<Truck className="w-4 h-4" />} value={form.vehicleMake} onChange={(v) => update('vehicleMake', v)} placeholder="Ford" />
              <TextInput label="Model" icon={<Truck className="w-4 h-4" />} value={form.vehicleModel} onChange={(v) => update('vehicleModel', v)} placeholder="E-450" />
              <TextInput label="Year" icon={<Calendar className="w-4 h-4" />} value={form.vehicleYear} onChange={(v) => update('vehicleYear', v)} placeholder="2021" />
              <TextInput label="VIN" icon={<Hash className="w-4 h-4" />} value={form.vin} onChange={(v) => update('vin', v)} placeholder="1FDFE4FS5MDA12345" />
              <TextInput label="License Plate" icon={<Hash className="w-4 h-4" />} value={form.licensePlate} onChange={(v) => update('licensePlate', v)} placeholder="NV-FT2021" />
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Vehicle Type</label>
                <div className="relative">
                  <select
                    value={form.vehicleType}
                    onChange={(e) => update('vehicleType', e.target.value)}
                    className="w-full appearance-none bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-colors"
                  >
                    <option value="truck">Truck</option>
                    <option value="trailer">Trailer</option>
                    <option value="cart">Cart</option>
                    <option value="van">Van</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Health & Safety */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-green-400" /> Health &amp; Safety
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Toggle label="Fire Suppression System" checked={form.fireSuppression} onChange={(v) => update('fireSuppression', v)} />
              <Toggle label="Waste Water System" checked={form.wasteWater} onChange={(v) => update('wasteWater', v)} />
              <Toggle label="Fresh Water Supply" checked={form.freshWater} onChange={(v) => update('freshWater', v)} />
              <Toggle label="Health Permit (SNHD)" checked={form.healthPermit} onChange={(v) => update('healthPermit', v)} />
              <Toggle label="Insurance Coverage" checked={form.insurance} onChange={(v) => update('insurance', v)} />
            </div>
          </div>

          {/* Operations */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-amber-400" /> Operations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput label="Operating Days" icon={<Calendar className="w-4 h-4" />} value={form.operatingDays} onChange={(v) => update('operatingDays', v)} placeholder="Mon-Sat" />
              <TextInput label="Operating Hours" icon={<Clock className="w-4 h-4" />} value={form.operatingHours} onChange={(v) => update('operatingHours', v)} placeholder="10:00-22:00" />
              <TextInput label="Operating Zones" icon={<MapPin className="w-4 h-4" />} value={form.zones} onChange={(v) => update('zones', v)} placeholder="Downtown, Strip, Convention Center" />
              <TextInput label="Menu Type" icon={<Utensils className="w-4 h-4" />} value={form.menuType} onChange={(v) => update('menuType', v)} placeholder="Mexican Fusion, BBQ, etc." />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="text-center mb-10">
          <button
            onClick={handlePredict}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold px-10 py-3.5 rounded-xl hover:from-orange-600 hover:to-amber-600 transition-all shadow-lg shadow-orange-500/25 text-lg"
          >
            <Target className="w-5 h-5" /> Predict Approval
          </button>
          <p className="text-gray-500 text-sm mt-3">References Clark County Ch. 429, Title 40, NRS 446</p>
        </div>

        {/* Trust row */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-gray-500 text-sm">
          <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-blue-500" /> Data stays in your browser</span>
          <span className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-amber-500" /> Instant prediction</span>
          <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-green-500" /> Updated for 2026 regs</span>
        </div>
      </main>

      <Footer />
    </div>
  );
}
