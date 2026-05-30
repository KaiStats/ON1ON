import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { MapContainer, TileLayer, Circle, Popup } from 'react-leaflet';
import L from 'leaflet';
import {
  MapPin, Brain, Calendar, TrendingUp, Users, Clock,
  DollarSign, AlertTriangle, ChevronRight, Lock, Zap,
  Target, Eye, Shield, Star, X
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

interface Zone {
  id: string;
  name: string;
  lat: number;
  lng: number;
  score: number;
  footTraffic: 'Very High' | 'High' | 'Medium' | 'Low';
  bestHours: string;
  avgDailyRevenue: string;
  peakDays: string[];
  competition: string;
  permitNotes: string;
  trending: 'up' | 'down' | 'stable';
  events: number;
}

interface AIInsight {
  type: 'opportunity' | 'warning' | 'tip';
  title: string;
  detail: string;
  zone: string;
}

interface CalendarEvent {
  id: string;
  name: string;
  date: string;
  zone: string;
  attendance: number;
  opportunityScore: number;
  revenuePotential: string;
}

const LAS_VEGAS_CENTER = L.latLng(36.12, -115.17);
const ZONES: Zone[] = [
  {
    id: 'strip',
    name: 'The Strip',
    lat: 36.1147,
    lng: -115.1728,
    score: 92,
    footTraffic: 'Very High',
    bestHours: '11AM–2PM, 6PM–11PM',
    avgDailyRevenue: '$1,800–$3,200',
    peakDays: ['Friday', 'Saturday', 'Sunday'],
    competition: 'High — 12 active trucks',
    permitNotes: 'Clark County mobile vendor permit required. Limited spots.',
    trending: 'up',
    events: 8,
  },
  {
    id: 'dtlv',
    name: 'Downtown DTLV',
    lat: 36.1699,
    lng: -115.1398,
    score: 85,
    footTraffic: 'High',
    bestHours: '11AM–2PM, 5PM–9PM',
    avgDailyRevenue: '$1,200–$2,400',
    peakDays: ['Thursday', 'Friday', 'Saturday'],
    competition: 'Medium — 7 active trucks',
    permitNotes: 'First Friday events bring 20k+ foot traffic.',
    trending: 'up',
    events: 6,
  },
  {
    id: 'summerlin',
    name: 'Summerlin',
    lat: 36.1672,
    lng: -115.3280,
    score: 78,
    footTraffic: 'Medium',
    bestHours: '11AM–1PM, 5PM–8PM',
    avgDailyRevenue: '$900–$1,600',
    peakDays: ['Saturday', 'Sunday'],
    competition: 'Low — 3 active trucks',
    permitNotes: 'HOA-friendly zones near parks. Family demographic.',
    trending: 'stable',
    events: 3,
  },
  {
    id: 'henderson',
    name: 'Henderson',
    lat: 36.0395,
    lng: -114.9817,
    score: 74,
    footTraffic: 'Medium',
    bestHours: '11AM–1PM, 5PM–8PM',
    avgDailyRevenue: '$800–$1,400',
    peakDays: ['Friday', 'Saturday'],
    competition: 'Low — 4 active trucks',
    permitNotes: 'Henderson business license required separately.',
    trending: 'stable',
    events: 2,
  },
  {
    id: 'unlv',
    name: 'UNLV/Medical',
    lat: 36.1083,
    lng: -115.1391,
    score: 81,
    footTraffic: 'High',
    bestHours: '10AM–2PM, 4PM–7PM',
    avgDailyRevenue: '$1,000–$1,800',
    peakDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    competition: 'Medium — 5 active trucks',
    permitNotes: 'University permits for on-campus. Street parking for adjacent.',
    trending: 'up',
    events: 4,
  },
  {
    id: 'airport',
    name: 'Airport/Convention',
    lat: 36.0840,
    lng: -115.1522,
    score: 76,
    footTraffic: 'High',
    bestHours: '7AM–10AM, 11AM–2PM',
    avgDailyRevenue: '$1,100–$2,000',
    peakDays: ['Tuesday', 'Wednesday', 'Thursday'],
    competition: 'Medium — 6 active trucks',
    permitNotes: 'Convention center permits spike during CES, SEMA, NAB.',
    trending: 'up',
    events: 5,
  },
];

const AI_INSIGHTS: AIInsight[] = [
  { type: 'opportunity', title: 'Strip South End Gap', detail: 'No food trucks between MGM and Mandalay Bay 11AM–2PM weekdays. Estimated $2,400/day revenue potential.', zone: 'The Strip' },
  { type: 'opportunity', title: 'UNLV Finals Week Surge', detail: 'Dec 9–13 finals week drives 40% more foot traffic near campus. Position early.', zone: 'UNLV/Medical' },
  { type: 'warning', title: 'Convention Center Permit Deadline', detail: 'CES 2026 vendor permits close Dec 1. Apply now to secure premium spots.', zone: 'Airport/Convention' },
  { type: 'tip', title: 'First Friday Optimization', detail: 'DTLV First Friday draws 20k+ visitors. Arrive by 4PM for prime positioning. Focus on grab-and-go items.', zone: 'Downtown DTLV' },
  { type: 'opportunity', title: 'Summerlin Weekend Markets', detail: 'Saturday farmers market at Downtown Summerlin has 3 open food truck spots. Low competition, high-income demographic.', zone: 'Summerlin' },
  { type: 'warning', title: 'Henderson Permit Changes', detail: 'New Henderson ordinance effective Jan 2026 requires separate mobile food vendor license. $150 fee.', zone: 'Henderson' },
];

const CALENDAR_EVENTS: CalendarEvent[] = [
  { id: '1', name: 'Las Vegas F1 Grand Prix', date: '2026-11-22', zone: 'The Strip', attendance: 315000, opportunityScore: 98, revenuePotential: '$4,500–$8,000' },
  { id: '2', name: 'First Friday Arts District', date: '2026-12-06', zone: 'Downtown DTLV', attendance: 25000, opportunityScore: 88, revenuePotential: '$2,200–$3,800' },
  { id: '3', name: 'CES 2026', date: '2026-01-06', zone: 'Airport/Convention', attendance: 180000, opportunityScore: 95, revenuePotential: '$3,500–$6,000' },
  { id: '4', name: 'Raiders vs Chiefs', date: '2026-12-14', zone: 'The Strip', attendance: 65000, opportunityScore: 91, revenuePotential: '$3,000–$5,200' },
  { id: '5', name: 'UNLV Homecoming', date: '2026-10-18', zone: 'UNLV/Medical', attendance: 30000, opportunityScore: 82, revenuePotential: '$1,800–$3,000' },
  { id: '6', name: 'Summerlin Holiday Parade', date: '2026-12-07', zone: 'Summerlin', attendance: 15000, opportunityScore: 75, revenuePotential: '$1,200–$2,200' },
];

function getScoreColor(score: number): string {
  if (score >= 90) return '#f59e0b';
  if (score >= 80) return '#f97316';
  if (score >= 70) return '#fb923c';
  return '#fdba74';
}

function getScoreRingColor(score: number): string {
  if (score >= 90) return 'text-amber-400';
  if (score >= 80) return 'text-orange-400';
  if (score >= 70) return 'text-orange-300';
  return 'text-amber-200';
}

function ScoreRing({ score, size = 64 }: { score: number; size?: number }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const colorClass = getScoreRingColor(score);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#374151" strokeWidth="4" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={colorClass}
        />
      </svg>
      <span className="absolute text-sm font-bold text-white">{score}</span>
    </div>
  );
}

type TabId = 'map' | 'ai' | 'events';

export default function LocationAIPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('map');
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [sortEvents, setSortEvents] = useState<'date' | 'score' | 'revenue'>('score');

  useEffect(() => {
    const linkId = 'leaflet-css';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
      link.crossOrigin = '';
      document.head.appendChild(link);
    }
  }, []);

  const handleZoneClick = useCallback((zone: Zone) => {
    setSelectedZone(zone);
    setShowDetail(true);
  }, []);

  const runAIAnalysis = useCallback(() => {
    setAiLoading(true);
    setTimeout(() => setAiLoading(false), 2000);
  }, []);

  const sortedEvents = [...CALENDAR_EVENTS].sort((a, b) => {
    if (sortEvents === 'score') return b.opportunityScore - a.opportunityScore;
    if (sortEvents === 'date') return new Date(a.date).getTime() - new Date(b.date).getTime();
    const parseRev = (s: string) => parseInt(s.replace(/[^0-9]/g, ''));
    return parseRev(b.revenuePotential) - parseRev(a.revenuePotential);
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-950">
        <Navbar />
        <div className="flex items-center justify-center min-h-[70vh]">
          <div className="text-center max-w-md mx-auto px-6">
            <Lock className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Login Required</h2>
            <p className="text-gray-400 mb-6">Sign in to access Location AI intelligence and zone analytics.</p>
            <button onClick={() => navigate('/login')} className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors">
              Sign In
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const hasStarterPlan = true;
  const hasProPlan = false;

  if (!hasStarterPlan) {
    return (
      <div className="min-h-screen bg-gray-950">
        <Navbar />
        <div className="flex items-center justify-center min-h-[70vh]">
          <div className="text-center max-w-lg mx-auto px-6">
            <Shield className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Starter+ Plan Required</h2>
            <p className="text-gray-400 mb-6">
              Location AI intelligence is available on Starter plans and above. Upgrade to unlock zone scoring, foot traffic data, and AI-powered location recommendations.
            </p>
            <button onClick={() => navigate('/pricing')} className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-8 py-3 rounded-lg font-semibold transition-all">
              View Plans & Pricing
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const tabs: { id: TabId; label: string; icon: typeof MapPin; locked?: boolean }[] = [
    { id: 'map', label: 'Zone Map', icon: MapPin },
    { id: 'ai', label: 'AI Analyzer', icon: Brain, locked: !hasProPlan },
    { id: 'events', label: 'Event Calendar', icon: Calendar },
  ];

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-500/20 rounded-lg">
              <MapPin className="w-6 h-6 text-orange-400" />
            </div>
            <h1 className="text-3xl font-bold text-white">Location AI</h1>
            <span className="bg-orange-500/20 text-orange-400 text-xs font-semibold px-2 py-1 rounded-full">BETA</span>
          </div>
          <p className="text-gray-400">AI-powered zone intelligence for Las Vegas food truck operators</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-800 pb-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => !tab.locked && setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-t-lg font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-gray-800 text-orange-400 border-b-2 border-orange-400'
                  : tab.locked
                    ? 'text-gray-600 cursor-not-allowed'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.locked && <Lock className="w-3 h-3 ml-1" />}
            </button>
          ))}
        </div>

        {/* Map Tab */}
        {activeTab === 'map' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Map */}
            <div className="lg:col-span-2 bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
              <div className="h-[500px]">
                <MapContainer
                  center={LAS_VEGAS_CENTER}
                  zoom={11}
                  style={{ height: '100%', width: '100%' }}
                  scrollWheelZoom={true}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  />
                  {ZONES.map((zone) => (
                    <Circle
                      key={zone.id}
                      center={[zone.lat, zone.lng]}
                      radius={2000}
                      pathOptions={{
                        color: getScoreColor(zone.score),
                        fillColor: getScoreColor(zone.score),
                        fillOpacity: 0.25,
                        weight: 2,
                      }}
                      eventHandlers={{
                        click: () => handleZoneClick(zone),
                      }}
                    >
                      <Popup>
                        <div className="text-center p-1">
                          <strong className="text-sm">{zone.name}</strong>
                          <div className="text-xs mt-1">Score: {zone.score}/100</div>
                          <div className="text-xs">{zone.footTraffic} traffic</div>
                        </div>
                      </Popup>
                    </Circle>
                  ))}
                </MapContainer>
              </div>
            </div>

            {/* Zone List */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-white mb-3">Las Vegas Zones</h3>
              {ZONES.map((zone) => (
                <button
                  key={zone.id}
                  onClick={() => handleZoneClick(zone)}
                  className={`w-full text-left bg-gray-900 border rounded-xl p-4 transition-all hover:border-orange-500/50 ${
                    selectedZone?.id === zone.id ? 'border-orange-500' : 'border-gray-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ScoreRing score={zone.score} size={48} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-white font-medium text-sm truncate">{zone.name}</h4>
                        {zone.trending === 'up' && <TrendingUp className="w-3 h-3 text-green-400 flex-shrink-0" />}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{zone.footTraffic}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{zone.bestHours.split(',')[0]}</span>
                      </div>
                      <div className="text-xs text-green-400 mt-1 flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />{zone.avgDailyRevenue}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-600 flex-shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* AI Analyzer Tab (Pro+) */}
        {activeTab === 'ai' && (
          <div>
            {!hasProPlan ? (
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
                <Brain className="w-16 h-16 text-orange-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">AI Analyzer — Pro+ Plan</h3>
                <p className="text-gray-400 mb-6 max-w-md mx-auto">
                  Get real-time web intelligence on best spots, competitor gaps, permit requirements, and revenue projections powered by AI.
                </p>
                <button onClick={() => navigate('/pricing')} className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-8 py-3 rounded-lg font-semibold transition-all">
                  Upgrade to Pro
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">AI Location Intelligence</h3>
                  <button
                    onClick={runAIAnalysis}
                    disabled={aiLoading}
                    className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    <Zap className="w-4 h-4" />
                    {aiLoading ? 'Analyzing...' : 'Run Analysis'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {AI_INSIGHTS.map((insight, idx) => (
                    <div
                      key={idx}
                      className={`bg-gray-900 border rounded-xl p-5 ${
                        insight.type === 'opportunity'
                          ? 'border-green-800'
                          : insight.type === 'warning'
                            ? 'border-amber-800'
                            : 'border-blue-800'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg flex-shrink-0 ${
                          insight.type === 'opportunity'
                            ? 'bg-green-500/20 text-green-400'
                            : insight.type === 'warning'
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-blue-500/20 text-blue-400'
                        }`}>
                          {insight.type === 'opportunity' ? <Target className="w-4 h-4" /> :
                           insight.type === 'warning' ? <AlertTriangle className="w-4 h-4" /> :
                           <Eye className="w-4 h-4" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-white font-medium text-sm">{insight.title}</h4>
                            <span className="text-xs text-gray-500">{insight.zone}</span>
                          </div>
                          <p className="text-gray-400 text-sm mt-1">{insight.detail}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Events Tab */}
        {activeTab === 'events' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h3 className="text-lg font-semibold text-white">Upcoming Events</h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Sort by:</span>
                {(['score', 'date', 'revenue'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSortEvents(s)}
                    className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                      sortEvents === s
                        ? 'bg-orange-500/20 text-orange-400'
                        : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {s === 'score' ? 'Opportunity' : s === 'date' ? 'Date' : 'Revenue'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedEvents.map((event) => (
                <div key={event.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="text-white font-semibold">{event.name}</h4>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                        <Calendar className="w-3 h-3" />
                        {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        <span className="text-gray-600">·</span>
                        <MapPin className="w-3 h-3" />
                        {event.zone}
                      </div>
                    </div>
                    <ScoreRing score={event.opportunityScore} size={44} />
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-500 text-xs">Attendance</span>
                      <p className="text-white font-medium">{event.attendance.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-gray-500 text-xs">Revenue Potential</span>
                      <p className="text-green-400 font-medium">{event.revenuePotential}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Zone Detail Panel */}
      {showDetail && selectedZone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setShowDetail(false)}>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <ScoreRing score={selectedZone.score} size={56} />
                  <div>
                    <h3 className="text-xl font-bold text-white">{selectedZone.name}</h3>
                    <span className="text-sm text-gray-400">Zone Score: {selectedZone.score}/100</span>
                  </div>
                </div>
                <button onClick={() => setShowDetail(false)} className="text-gray-500 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-800 rounded-lg p-3">
                    <div className="text-xs text-gray-500 flex items-center gap-1"><Users className="w-3 h-3" />Foot Traffic</div>
                    <p className="text-white font-semibold mt-1">{selectedZone.footTraffic}</p>
                  </div>
                  <div className="bg-gray-800 rounded-lg p-3">
                    <div className="text-xs text-gray-500 flex items-center gap-1"><DollarSign className="w-3 h-3" />Avg Daily Revenue</div>
                    <p className="text-green-400 font-semibold mt-1">{selectedZone.avgDailyRevenue}</p>
                  </div>
                  <div className="bg-gray-800 rounded-lg p-3">
                    <div className="text-xs text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3" />Best Hours</div>
                    <p className="text-white font-semibold mt-1 text-sm">{selectedZone.bestHours}</p>
                  </div>
                  <div className="bg-gray-800 rounded-lg p-3">
                    <div className="text-xs text-gray-500 flex items-center gap-1"><Calendar className="w-3 h-3" />Upcoming Events</div>
                    <p className="text-white font-semibold mt-1">{selectedZone.events}</p>
                  </div>
                </div>

                <div className="bg-gray-800 rounded-lg p-3">
                  <div className="text-xs text-gray-500 mb-1">Peak Days</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedZone.peakDays.map((d) => (
                      <span key={d} className="bg-orange-500/20 text-orange-400 text-xs px-2 py-0.5 rounded-full">{d}</span>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-800 rounded-lg p-3">
                  <div className="text-xs text-gray-500 flex items-center gap-1 mb-1"><Star className="w-3 h-3" />Competition</div>
                  <p className="text-white text-sm">{selectedZone.competition}</p>
                </div>

                <div className="bg-gray-800 rounded-lg p-3">
                  <div className="text-xs text-gray-500 flex items-center gap-1 mb-1"><Shield className="w-3 h-3" />Permit Notes</div>
                  <p className="text-gray-300 text-sm">{selectedZone.permitNotes}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
