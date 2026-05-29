import { useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  FileText,
  Download,
  ChevronDown,
  ChevronUp,
  Filter,
  Mail,
  Calendar,
  Star,
  Search,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  X,
} from 'lucide-react';

interface ScanReport {
  id: string;
  date: string;
  score: number;
  totalLoss: number;
  leaksFound: number;
  topIssue: string;
  sections: ReportSection[];
}

interface ReportSection {
  title: string;
  score: number;
  findings: string[];
  recommendation: string;
}

const mockReports: ScanReport[] = [
  {
    id: 'rpt-001',
    date: '2025-06-15',
    score: 78,
    totalLoss: 12400,
    leaksFound: 5,
    topIssue: 'Menu pricing below market average',
    sections: [
      { title: 'Menu Analysis', score: 72, findings: ['3 items priced below market', 'Missing combo options', 'No seasonal items'], recommendation: 'Introduce 2 combo meals and raise taco price by $1' },
      { title: 'Location Strategy', score: 82, findings: ['Good foot traffic coverage', 'Missing Arts District opportunity'], recommendation: 'Add Wednesday Arts District rotation' },
      { title: 'Operations', score: 80, findings: ['Prep time could improve', 'Good inventory management'], recommendation: 'Pre-prep sauces to cut 15 min per shift' },
    ],
  },
  {
    id: 'rpt-002',
    date: '2025-06-01',
    score: 71,
    totalLoss: 15200,
    leaksFound: 7,
    topIssue: 'Inefficient scheduling pattern',
    sections: [
      { title: 'Menu Analysis', score: 68, findings: ['4 low-margin items', 'Drink prices too low', 'No upsell strategy'], recommendation: 'Remove 2 underperformers, add premium drink options' },
      { title: 'Location Strategy', score: 75, findings: ['Strip location underperforming Fridays', 'Downtown Saturday strong'], recommendation: 'Swap Friday Strip for Henderson market' },
      { title: 'Scheduling', score: 65, findings: ['Missing lunch rush coverage', 'Overstaffed Tuesdays'], recommendation: 'Shift Tuesday staff to lunch rush coverage' },
    ],
  },
  {
    id: 'rpt-003',
    date: '2025-05-15',
    score: 65,
    totalLoss: 18900,
    leaksFound: 9,
    topIssue: 'No competitive monitoring',
    sections: [
      { title: 'Menu Analysis', score: 60, findings: ['5 items need repricing', 'Portion costs too high', 'No vegetarian option'], recommendation: 'Full menu revamp with cost analysis' },
      { title: 'Competition', score: 55, findings: ['2 new competitors in zone', 'No differentiation strategy', 'Price war risk'], recommendation: 'Differentiate with unique specialty item' },
      { title: 'Marketing', score: 70, findings: ['Low social media presence', 'No loyalty program'], recommendation: 'Launch Instagram campaign + punch card system' },
    ],
  },
  {
    id: 'rpt-004',
    date: '2025-05-01',
    score: 58,
    totalLoss: 22100,
    leaksFound: 11,
    topIssue: 'Revenue leakage across all areas',
    sections: [
      { title: 'Overall Health', score: 58, findings: ['Significant revenue leaks detected', 'Multiple areas need attention', 'Positive trajectory possible'], recommendation: 'Prioritize top 3 fixes for immediate impact' },
      { title: 'Financial', score: 52, findings: ['Food cost ratio too high at 38%', 'No financial tracking system'], recommendation: 'Target 28-32% food cost ratio' },
      { title: 'Growth', score: 64, findings: ['Catering opportunity untapped', 'Event season approaching'], recommendation: 'Launch catering menu before summer events' },
    ],
  },
];

export default function ReportResultsPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [expandedReport, setExpandedReport] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [scoreFilter, setScoreFilter] = useState<[number, number]>([0, 100]);
  const [showFilters, setShowFilters] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  const [showShareModal, setShowShareModal] = useState<string | null>(null);

  const filteredReports = useMemo(() => {
    return mockReports.filter((r) => {
      if (searchTerm && !r.topIssue.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      if (r.score < scoreFilter[0] || r.score > scoreFilter[1]) return false;
      if (dateFilter === '30d') {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 30);
        if (new Date(r.date) < cutoff) return false;
      } else if (dateFilter === '7d') {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 7);
        if (new Date(r.date) < cutoff) return false;
      }
      return true;
    });
  }, [searchTerm, dateFilter, scoreFilter]);

  const avgScore = filteredReports.length > 0
    ? Math.round(filteredReports.reduce((s, r) => s + r.score, 0) / filteredReports.length)
    : 0;
  const totalLeaks = filteredReports.reduce((s, r) => s + r.leaksFound, 0);
  const totalLoss = filteredReports.reduce((s, r) => s + r.totalLoss, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 max-w-md text-center">
            <FileText className="w-16 h-16 text-orange-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Sign In Required</h1>
            <p className="text-gray-600 mb-6">Sign in to view and export your scan reports.</p>
            <button onClick={() => navigate('/login')} className="px-6 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors">
              Sign In
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const handleExportCSV = (report: ScanReport) => {
    const rows = [
      ['Section', 'Score', 'Findings', 'Recommendation'],
      ...report.sections.map((s) => [s.title, String(s.score), s.findings.join('; '), s.recommendation]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `on1on-report-${report.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = (report: ScanReport) => {
    const content = `ON1ON Report ${report.id}\nDate: ${report.date}\nScore: ${report.score}/100\n\n${
      report.sections.map((s) => `${s.title} (${s.score}/100)\nFindings: ${s.findings.join(', ')}\nRecommendation: ${s.recommendation}`).join('\n\n')
    }`;
    const blob = new Blob([content], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `on1on-report-${report.id}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const scoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-amber-600';
    return 'text-red-600';
  };

  const scoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Scan Reports</h1>
          <p className="text-gray-500 mt-1">View, filter, and export your revenue scan results</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-4 h-4 text-orange-500" />
              <span className="text-sm text-gray-500">Total Reports</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{filteredReports.length}</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-1">
              <Star className="w-4 h-4 text-orange-500" />
              <span className="text-sm text-gray-500">Avg Score</span>
            </div>
            <p className={`text-2xl font-bold ${scoreColor(avgScore)}`}>{avgScore}/100</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              <span className="text-sm text-gray-500">Leaks Found</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{totalLeaks}</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-orange-500" />
              <span className="text-sm text-gray-500">Total Loss Identified</span>
            </div>
            <p className="text-2xl font-bold text-red-600">${totalLoss.toLocaleString()}</p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="all">All Dates</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
            >
              <Filter className="w-4 h-4" />
              Score Filter
            </button>
          </div>
          {showFilters && (
            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-4">
              <span className="text-sm text-gray-500">Score Range:</span>
              <input
                type="number"
                value={scoreFilter[0]}
                onChange={(e) => setScoreFilter([parseInt(e.target.value) || 0, scoreFilter[1]])}
                className="w-20 border border-gray-200 rounded-lg px-2 py-1 text-sm"
                min={0}
                max={100}
              />
              <span className="text-gray-400">to</span>
              <input
                type="number"
                value={scoreFilter[1]}
                onChange={(e) => setScoreFilter([scoreFilter[0], parseInt(e.target.value) || 100])}
                className="w-20 border border-gray-200 rounded-lg px-2 py-1 text-sm"
                min={0}
                max={100}
              />
            </div>
          )}
        </div>

        {/* Report List */}
        <div className="space-y-4">
          {filteredReports.map((report) => (
            <div key={report.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <button
                className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50 transition-colors"
                onClick={() => setExpandedReport(expandedReport === report.id ? null : report.id)}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${scoreBg(report.score)}`}>
                    {report.score}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-500">{report.date}</span>
                    </div>
                    <p className="font-medium text-gray-900 mt-0.5">{report.topIssue}</p>
                    <p className="text-xs text-gray-400">{report.leaksFound} leaks · ${report.totalLoss.toLocaleString()} potential loss</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {expandedReport === report.id ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                </div>
              </button>

              {expandedReport === report.id && (
                <div className="border-t border-gray-100 p-6">
                  {/* Report Sections */}
                  <div className="space-y-4 mb-6">
                    {report.sections.map((section, i) => (
                      <div key={i} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">{section.title}</h4>
                          <span className={`text-sm font-medium ${scoreColor(section.score)}`}>{section.score}/100</span>
                        </div>
                        <ul className="space-y-1 mb-3">
                          {section.findings.map((f, j) => (
                            <li key={j} className="flex items-start gap-2 text-sm text-gray-600">
                              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gray-300 flex-shrink-0" />
                              {f}
                            </li>
                          ))}
                        </ul>
                        <div className="flex items-start gap-2 p-3 bg-orange-50 rounded-lg">
                          <CheckCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                          <p className="text-sm text-orange-800">{section.recommendation}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Export / Share Actions */}
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => handleExportCSV(report)}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Export CSV
                    </button>
                    <button
                      onClick={() => handleExportPDF(report)}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Export PDF
                    </button>
                    <button
                      onClick={() => setShowShareModal(report.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                      Share via Email
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {filteredReports.length === 0 && (
            <div className="bg-white rounded-xl p-12 shadow-sm border border-gray-100 text-center">
              <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No reports match your filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Share Report</h3>
              <button onClick={() => setShowShareModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Recipient Email</label>
              <input
                type="email"
                value={shareEmail}
                onChange={(e) => setShareEmail(e.target.value)}
                placeholder="partner@example.com"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowShareModal(null)} className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
                Cancel
              </button>
              <button
                onClick={() => { setShowShareModal(null); setShareEmail(''); }}
                className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600"
              >
                Send Report
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
