import { useState, useEffect } from 'react';
import { Search, AlertTriangle, DollarSign, Clock, Wrench, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ViolationType {
  id: string;
  violation_number: number;
  violation_name: string;
  visual_indicator: string;
  fine_amount: string;
  lost_revenue: string;
  how_to_fix: string;
  fix_cost: string;
  fix_time: string;
  severity: 'minor' | 'major' | 'critical';
  demerit_points: number;
}

export default function ViolationReference() {
  const [violations, setViolations] = useState<ViolationType[]>([]);
  const [filteredViolations, setFilteredViolations] = useState<ViolationType[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [expandedViolation, setExpandedViolation] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadViolations();
  }, []);

  useEffect(() => {
    filterViolations();
  }, [searchTerm, selectedSeverity, violations]);

  const loadViolations = async () => {
    try {
      const { data, error } = await supabase
        .from('violation_types')
        .select('*')
        .order('violation_number');

      if (error) throw error;
      setViolations(data || []);
      setFilteredViolations(data || []);
    } catch (error) {
      console.error('Error loading violations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterViolations = () => {
    let filtered = violations;

    if (selectedSeverity !== 'all') {
      filtered = filtered.filter(v => v.severity === selectedSeverity);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(v =>
        v.violation_name.toLowerCase().includes(term) ||
        v.visual_indicator.toLowerCase().includes(term)
      );
    }

    setFilteredViolations(filtered);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'major': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'minor': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSeverityBadge = (severity: string, demerits: number) => {
    const colors = {
      critical: 'bg-red-100 text-red-800 border-red-300',
      major: 'bg-orange-100 text-orange-800 border-orange-300',
      minor: 'bg-yellow-100 text-yellow-800 border-yellow-300'
    };

    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${colors[severity as keyof typeof colors]}`}>
        <span className="uppercase">{severity}</span>
        <span className="opacity-75">•</span>
        <span>{demerits} Demerits</span>
      </div>
    );
  };

  const formatSteps = (text: string) => {
    const steps = text.match(/\d+\.\s+[^0-9]+/g) || [];
    if (steps.length === 0) return <p className="text-sm text-gray-700">{text}</p>;

    return (
      <ol className="space-y-2 text-sm text-gray-700">
        {steps.map((step, idx) => (
          <li key={idx} className="flex gap-2">
            <span className="font-semibold text-blue-600 min-w-6">{idx + 1}.</span>
            <span>{step.replace(/^\d+\.\s+/, '')}</span>
          </li>
        ))}
      </ol>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">Las Vegas Food Truck Violation Reference</h2>
        <p className="text-blue-100">Complete guide to SNHD violations, fines, and fixes</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search violations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <select
          value={selectedSeverity}
          onChange={(e) => setSelectedSeverity(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Severities</option>
          <option value="minor">Minor</option>
          <option value="major">Major</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      <div className="grid gap-4">
        {filteredViolations.map((violation) => (
          <div
            key={violation.id}
            className={`border-2 rounded-lg overflow-hidden transition-all ${
              expandedViolation === violation.violation_number
                ? getSeverityColor(violation.severity)
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <button
              onClick={() => setExpandedViolation(
                expandedViolation === violation.violation_number ? null : violation.violation_number
              )}
              className="w-full p-4 text-left hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-sm">
                      {violation.violation_number}
                    </span>
                    <h3 className="font-bold text-gray-900">{violation.violation_name}</h3>
                  </div>
                  <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      {violation.fine_amount}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {violation.fix_time}
                    </span>
                    <span className="flex items-center gap-1">
                      <Wrench className="w-4 h-4" />
                      {violation.fix_cost}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  {getSeverityBadge(violation.severity, violation.demerit_points)}
                  {expandedViolation === violation.violation_number ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </div>
            </button>

            {expandedViolation === violation.violation_number && (
              <div className="border-t border-gray-200 bg-white p-6 space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-orange-500" />
                    What to Look For (Visual Indicator)
                  </h4>
                  <p className="text-sm text-gray-700 leading-relaxed">{violation.visual_indicator}</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h4 className="font-semibold text-red-900 mb-2">Financial Impact</h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium text-red-800">Fine:</span>
                        <p className="text-red-700">{violation.fine_amount}</p>
                      </div>
                      <div>
                        <span className="font-medium text-red-800">Lost Revenue:</span>
                        <p className="text-red-700">{violation.lost_revenue}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-900 mb-2">Fix Details</h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium text-blue-800">Cost:</span>
                        <p className="text-blue-700">{violation.fix_cost}</p>
                      </div>
                      <div>
                        <span className="font-medium text-blue-800">Time:</span>
                        <p className="text-blue-700">{violation.fix_time}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="font-semibold text-green-900 mb-3 flex items-center gap-2">
                    <Wrench className="w-4 h-4" />
                    How to Fix
                  </h4>
                  {formatSteps(violation.how_to_fix)}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredViolations.length === 0 && (
        <div className="text-center py-12">
          <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No violations found matching your search.</p>
        </div>
      )}
    </div>
  );
}
