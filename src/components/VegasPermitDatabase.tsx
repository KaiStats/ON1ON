import { useState } from 'react';
import { FileText, DollarSign, Clock, AlertCircle, ExternalLink, Search } from 'lucide-react';

interface Permit {
  name: string;
  authority: string;
  cost: string;
  renewal: string;
  requirements: string[];
  process: string;
  timeline: string;
  url?: string;
  critical: boolean;
}

const permits: Permit[] = [
  {
    name: 'Mobile Vendor Permit',
    authority: 'Clark County Business License',
    cost: '$50-$200 depending on zone',
    renewal: 'Annual',
    requirements: [
      'Valid Nevada business license',
      'Proof of vehicle insurance',
      'Fire extinguisher inspection certificate',
      'Propane tank certification (if applicable)',
      'Zone-specific application',
    ],
    process: 'Apply online or in-person at Clark County Business License office. Submit all required documents and pay fee. Receive permit within 5-7 business days.',
    timeline: '5-7 business days',
    url: 'https://www.clarkcountynv.gov/government/departments/business_license',
    critical: true,
  },
  {
    name: 'Health Permit (Food Service)',
    authority: 'Southern Nevada Health District',
    cost: '$150-$300 annually',
    renewal: 'Annual',
    requirements: [
      'Food handler cards for all employees',
      'Vehicle health inspection (passed)',
      'Commissary agreement letter',
      'Menu approval',
      'Water supply and waste disposal plan',
      'Thermometer calibration records',
    ],
    process: 'Schedule vehicle inspection with SNHD. Pass inspection. Submit application with all documents. Attend food safety briefing if required.',
    timeline: '10-14 business days after inspection',
    url: 'https://www.southernnevadahealthdistrict.org/permits-and-regulations/food-establishments/',
    critical: true,
  },
  {
    name: 'Business License',
    authority: 'Clark County or City of Las Vegas',
    cost: '$200 initial, $100 renewal',
    renewal: 'Annual',
    requirements: [
      'Nevada State Business License',
      'Federal EIN',
      'Business bank account',
      'Certificate of occupancy (for commissary)',
      'Zoning approval',
    ],
    process: 'Register business with Nevada Secretary of State first. Then apply for county/city business license. Provide all business formation documents.',
    timeline: '3-5 business days',
    url: 'https://www.clarkcountynv.gov/government/departments/business_license',
    critical: true,
  },
  {
    name: 'Special Events Permit',
    authority: 'Event Organizer or Venue',
    cost: '$150-$500 per event',
    renewal: 'Per event',
    requirements: [
      'Current health permit',
      'Current mobile vendor permit',
      'Certificate of insurance ($1M-$2M liability)',
      'Event-specific vendor agreement',
      'Setup diagram/floor plan',
    ],
    process: 'Contact event organizer directly. Submit application and insurance certificate. Pay event fee. Receive vendor badge and location assignment.',
    timeline: '2-4 weeks before event (earlier for major events)',
    critical: false,
  },
  {
    name: 'Fire Marshal Permit',
    authority: 'Clark County Fire Department',
    cost: '$100 inspection fee',
    renewal: 'Annual or as needed',
    requirements: [
      'Fire suppression system (if cooking with grease)',
      'Multiple fire extinguishers',
      'Propane safety certification',
      'Electrical safety inspection',
      'Emergency exit plan',
    ],
    process: 'Schedule inspection with Fire Marshal. Ensure all equipment meets code. Pass inspection. Receive permit and inspection sticker.',
    timeline: '7-10 business days',
    url: 'https://www.clarkcountynv.gov/government/departments/fire_department',
    critical: true,
  },
  {
    name: 'Temporary Use Permit',
    authority: 'Clark County',
    cost: '$50-$150',
    renewal: 'Per location/event',
    requirements: [
      'Property owner permission letter',
      'Site plan showing truck location',
      'Parking impact statement',
      'Duration of operation (max 30 days)',
    ],
    process: 'Submit application with property owner consent. Provide site plan. Pay fee. Receive approval within 5-7 days.',
    timeline: '5-7 business days',
    critical: false,
  },
  {
    name: 'Sellers Permit (Sales Tax)',
    authority: 'Nevada Department of Taxation',
    cost: 'Free',
    renewal: 'Active until cancelled',
    requirements: [
      'Nevada business license',
      'Federal EIN',
      'Business bank account',
      'Estimated monthly sales',
    ],
    process: 'Register online with Nevada Tax Center. Provide business information. Receive permit number immediately. File sales tax monthly or quarterly.',
    timeline: 'Immediate (online)',
    url: 'https://tax.nv.gov',
    critical: true,
  },
  {
    name: 'Strip/Downtown Special Permit',
    authority: 'Las Vegas Metro Police or Property Owner',
    cost: '$200-$500 + property fees',
    renewal: 'Varies by location',
    requirements: [
      'All standard permits current',
      'Enhanced insurance coverage',
      'Security deposit',
      'Specific operating hours agreement',
      'Background check',
    ],
    process: 'Apply through property owner or police special events unit. Enhanced vetting process. Higher fees for premium locations.',
    timeline: '30-60 days',
    critical: false,
  },
];

export default function VegasPermitDatabase() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showCriticalOnly, setShowCriticalOnly] = useState(false);

  const filteredPermits = permits.filter((permit) => {
    const matchesSearch =
      permit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      permit.authority.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCritical = !showCriticalOnly || permit.critical;
    return matchesSearch && matchesCritical;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg p-8">
        <div className="flex items-center gap-4 mb-4">
          <FileText className="w-12 h-12" />
          <div>
            <h2 className="text-3xl font-bold">Vegas Permit Requirements Database</h2>
            <p className="text-amber-100 mt-2">
              Comprehensive guide to all permits, licenses, and certifications needed for food truck operations in Las Vegas
            </p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border-2 border-red-200 dark:border-red-800">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Critical Permits</h3>
          </div>
          <p className="text-2xl font-bold text-red-600">
            {permits.filter((p) => p.critical).length}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Total Permits</h3>
          </div>
          <p className="text-2xl font-bold text-blue-600">{permits.length}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Est. Total Cost</h3>
          </div>
          <p className="text-2xl font-bold text-green-600">$800-$1,500</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-purple-600" />
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Setup Time</h3>
          </div>
          <p className="text-2xl font-bold text-purple-600">4-6 weeks</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search permits..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            />
          </div>
          <label className="flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-700 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={showCriticalOnly}
              onChange={(e) => setShowCriticalOnly(e.target.checked)}
              className="w-4 h-4 text-red-600 rounded"
            />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Critical Only
            </span>
          </label>
        </div>
      </div>

      {/* Permits Grid */}
      <div className="grid gap-6">
        {filteredPermits.map((permit) => (
          <div
            key={permit.name}
            className={`bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden border-2 ${
              permit.critical ? 'border-red-200 dark:border-red-800' : 'border-transparent'
            }`}
          >
            <div className={`p-6 ${permit.critical ? 'bg-red-50 dark:bg-red-900/20' : ''}`}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">{permit.name}</h3>
                    {permit.critical && (
                      <span className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded uppercase">
                        Required
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{permit.authority}</p>
                </div>
                {permit.url && (
                  <a
                    href={permit.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap"
                  >
                    Apply Online
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>

              <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <h4 className="font-semibold text-sm text-slate-700 dark:text-slate-300">Cost</h4>
                  </div>
                  <p className="text-sm text-slate-900 dark:text-white font-semibold">{permit.cost}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <h4 className="font-semibold text-sm text-slate-700 dark:text-slate-300">Timeline</h4>
                  </div>
                  <p className="text-sm text-slate-900 dark:text-white font-semibold">{permit.timeline}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4 text-purple-600" />
                    <h4 className="font-semibold text-sm text-slate-700 dark:text-slate-300">Renewal</h4>
                  </div>
                  <p className="text-sm text-slate-900 dark:text-white font-semibold">{permit.renewal}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-white mb-2">Requirements</h4>
                  <ul className="space-y-1">
                    {permit.requirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                        <span className="text-blue-600 mt-1">•</span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-white mb-2">Process</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{permit.process}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredPermits.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-lg">
          <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">No permits found matching your search</p>
        </div>
      )}
    </div>
  );
}
