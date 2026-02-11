import { useState } from 'react';
import { AlertTriangle, CheckCircle, Clock, Image, FileText, Calendar, TrendingDown, Filter } from 'lucide-react';

interface Violation {
  id: string;
  date: string;
  category: string;
  severity: 'critical' | 'major' | 'minor';
  description: string;
  regulationCode: string;
  status: 'open' | 'resolved' | 'pending';
  resolvedDate?: string;
  inspector: string;
  location: string;
  fineAmount?: number;
  resolutionNotes?: string;
  photoUrl?: string;
}

export default function ViolationHistory() {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<string>('all');

  const violations: Violation[] = [
    {
      id: '1',
      date: '2025-11-15',
      category: 'Food Temperature',
      severity: 'critical',
      description: 'Hot food held below 135°F during service',
      regulationCode: 'SNHD 5.1.2',
      status: 'resolved',
      resolvedDate: '2025-11-15',
      inspector: 'J. Martinez',
      location: 'Downtown Food Truck Lot',
      fineAmount: 250,
      resolutionNotes: 'Replaced faulty heating element. Food discarded per protocol. Re-inspection passed.',
    },
    {
      id: '2',
      date: '2025-10-08',
      category: 'Handwashing Station',
      severity: 'major',
      description: 'Handwashing station running out of paper towels',
      regulationCode: 'SNHD 6.2.1',
      status: 'resolved',
      resolvedDate: '2025-10-08',
      inspector: 'S. Chen',
      location: 'Las Vegas Convention Center',
      fineAmount: 0,
      resolutionNotes: 'Corrected immediately on-site. Implemented daily pre-shift checklist.',
    },
    {
      id: '3',
      date: '2025-09-22',
      category: 'Fire Safety',
      severity: 'critical',
      description: 'Fire extinguisher inspection tag expired',
      regulationCode: 'CCFD 3.12.4',
      status: 'resolved',
      resolvedDate: '2025-09-23',
      inspector: 'R. Johnson',
      location: 'Fremont Street',
      fineAmount: 150,
      resolutionNotes: 'Scheduled immediate inspection with certified technician. Updated maintenance calendar.',
    },
    {
      id: '4',
      date: '2025-08-30',
      category: 'Food Storage',
      severity: 'minor',
      description: 'Food containers missing date labels',
      regulationCode: 'SNHD 6.1.3',
      status: 'resolved',
      resolvedDate: '2025-08-30',
      inspector: 'M. Williams',
      location: 'The Strip - Caesars Palace',
      fineAmount: 0,
      resolutionNotes: 'Added labels immediately. Staff retrained on proper labeling procedures.',
    },
    {
      id: '5',
      date: '2025-07-18',
      category: 'Cleanliness',
      severity: 'major',
      description: 'Grease buildup on cooking surfaces',
      regulationCode: 'SNHD 5.3.2',
      status: 'resolved',
      resolvedDate: '2025-07-19',
      inspector: 'A. Thompson',
      location: 'Arts District',
      fineAmount: 100,
      resolutionNotes: 'Deep cleaned all surfaces. Implemented enhanced cleaning schedule.',
    },
    {
      id: '6',
      date: '2025-06-05',
      category: 'Waste Disposal',
      severity: 'major',
      description: 'Gray water tank over 80% capacity during operations',
      regulationCode: 'SNHD 7.2.1',
      status: 'resolved',
      resolvedDate: '2025-06-05',
      inspector: 'L. Garcia',
      location: 'Container Park',
      fineAmount: 125,
      resolutionNotes: 'Emptied tank immediately. Set up more frequent disposal schedule.',
    },
    {
      id: '7',
      date: '2025-05-12',
      category: 'Permit Display',
      severity: 'minor',
      description: 'Health permit partially obscured by menu board',
      regulationCode: 'SNHD 4.2.1',
      status: 'resolved',
      resolvedDate: '2025-05-12',
      inspector: 'D. Lee',
      location: 'Springs Preserve',
      fineAmount: 0,
      resolutionNotes: 'Relocated permit to clear viewing position at service window.',
    },
    {
      id: '8',
      date: '2025-04-20',
      category: 'Equipment',
      severity: 'minor',
      description: 'Thermometer not readily accessible in storage area',
      regulationCode: 'SNHD 6.4.2',
      status: 'resolved',
      resolvedDate: '2025-04-20',
      inspector: 'K. Patel',
      location: 'Downtown Food Truck Lot',
      fineAmount: 0,
      resolutionNotes: 'Installed thermometer holder in easily accessible location.',
    },
  ];

  const filteredViolations = violations.filter((violation) => {
    const matchesStatus = filterStatus === 'all' || violation.status === filterStatus;
    const matchesSeverity = filterSeverity === 'all' || violation.severity === filterSeverity;

    let matchesTime = true;
    if (timeRange !== 'all') {
      const violationDate = new Date(violation.date);
      const now = new Date();
      const daysAgo = Math.floor((now.getTime() - violationDate.getTime()) / (1000 * 60 * 60 * 24));

      if (timeRange === '30') matchesTime = daysAgo <= 30;
      else if (timeRange === '90') matchesTime = daysAgo <= 90;
      else if (timeRange === '180') matchesTime = daysAgo <= 180;
      else if (timeRange === '365') matchesTime = daysAgo <= 365;
    }

    return matchesStatus && matchesSeverity && matchesTime;
  });

  const getSeverityColor = (severity: string) => {
    if (severity === 'critical') return 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300';
    if (severity === 'major') return 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900/30 dark:text-orange-300';
    return 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-300';
  };

  const getStatusIcon = (status: string) => {
    if (status === 'resolved') return <CheckCircle className="w-5 h-5 text-green-600" />;
    if (status === 'pending') return <Clock className="w-5 h-5 text-yellow-600" />;
    return <AlertTriangle className="w-5 h-5 text-red-600" />;
  };

  const getStatusColor = (status: string) => {
    if (status === 'resolved') return 'bg-green-100 text-green-800 border-green-300';
    if (status === 'pending') return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    return 'bg-red-100 text-red-800 border-red-300';
  };

  const totalFines = violations.reduce((sum, v) => sum + (v.fineAmount || 0), 0);
  const resolvedCount = violations.filter((v) => v.status === 'resolved').length;
  const avgResolutionTime = violations.filter((v) => v.resolvedDate).length > 0
    ? Math.round(
        violations
          .filter((v) => v.resolvedDate)
          .reduce((sum, v) => {
            const days = Math.floor(
              (new Date(v.resolvedDate!).getTime() - new Date(v.date).getTime()) / (1000 * 60 * 60 * 24)
            );
            return sum + days;
          }, 0) /
          violations.filter((v) => v.resolvedDate).length
      )
    : 0;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Total Violations</h3>
          </div>
          <p className="text-3xl font-bold">{violations.length}</p>
          <p className="text-sm opacity-75 mt-1">all time</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Resolved</h3>
          </div>
          <p className="text-3xl font-bold">{resolvedCount}</p>
          <p className="text-sm opacity-75 mt-1">{Math.round((resolvedCount / violations.length) * 100)}% rate</p>
        </div>

        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Avg Resolution</h3>
          </div>
          <p className="text-3xl font-bold">{avgResolutionTime}</p>
          <p className="text-sm opacity-75 mt-1">days</p>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <TrendingDown className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Total Fines</h3>
          </div>
          <p className="text-3xl font-bold">${totalFines}</p>
          <p className="text-sm opacity-75 mt-1">paid</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 flex items-center gap-2">
            <Filter className="w-5 h-5 text-slate-400" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Filters:</span>
          </div>

          <div className="flex flex-wrap gap-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm"
            >
              <option value="all">All Status</option>
              <option value="resolved">Resolved</option>
              <option value="pending">Pending</option>
              <option value="open">Open</option>
            </select>

            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm"
            >
              <option value="all">All Severity</option>
              <option value="critical">Critical</option>
              <option value="major">Major</option>
              <option value="minor">Minor</option>
            </select>

            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm"
            >
              <option value="all">All Time</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
              <option value="180">Last 6 Months</option>
              <option value="365">Last Year</option>
            </select>
          </div>
        </div>
      </div>

      {/* Violations Timeline */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Violation History</h2>

        {filteredViolations.map((violation, idx) => (
          <div
            key={violation.id}
            className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 border-l-4 border-slate-300 dark:border-slate-600"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-4 flex-1">
                <div className="mt-1">{getStatusIcon(violation.status)}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{violation.category}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-semibold border ${getSeverityColor(violation.severity)}`}>
                      {violation.severity.toUpperCase()}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-semibold border ${getStatusColor(violation.status)}`}>
                      {violation.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{violation.description}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Regulation: <span className="font-mono font-semibold">{violation.regulationCode}</span>
                  </p>
                </div>
              </div>
              {violation.fineAmount && violation.fineAmount > 0 && (
                <div className="text-right">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Fine</p>
                  <p className="text-xl font-bold text-red-600 dark:text-red-400">${violation.fineAmount}</p>
                </div>
              )}
            </div>

            {/* Details Grid */}
            <div className="grid md:grid-cols-4 gap-4 py-4 border-t border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Violation Date</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {new Date(violation.date).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {violation.resolvedDate && (
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Resolved Date</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {new Date(violation.resolvedDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Inspector</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{violation.inspector}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Location</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{violation.location}</p>
              </div>
            </div>

            {/* Resolution Notes */}
            {violation.resolutionNotes && (
              <div className="mt-4 bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
                <p className="text-sm font-semibold text-green-900 dark:text-green-100 mb-2">Resolution Notes</p>
                <p className="text-sm text-green-800 dark:text-green-200">{violation.resolutionNotes}</p>
              </div>
            )}

            {/* Photo */}
            {violation.photoUrl && (
              <div className="mt-4">
                <button className="flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors text-sm font-medium">
                  <Image className="w-4 h-4" />
                  View Photo Documentation
                </button>
              </div>
            )}
          </div>
        ))}

        {filteredViolations.length === 0 && (
          <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-lg">
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400">No violations found matching your criteria</p>
            <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">Keep up the great work!</p>
          </div>
        )}
      </div>
    </div>
  );
}
