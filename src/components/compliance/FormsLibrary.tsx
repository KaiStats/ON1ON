import { useState } from 'react';
import { FileText, Download, Search, Filter, ExternalLink, CheckCircle } from 'lucide-react';

interface Form {
  id: string;
  title: string;
  description: string;
  category: 'permits' | 'health' | 'business' | 'safety' | 'tax' | 'vehicle';
  required: boolean;
  frequency: string;
  fileSize: string;
  lastUpdated: string;
  downloadUrl: string;
  officialLink: string;
}

export default function FormsLibrary() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterRequired, setFilterRequired] = useState<boolean | null>(null);

  const forms: Form[] = [
    {
      id: '1',
      title: 'Mobile Food Permit Application',
      description: 'Apply for or renew your Southern Nevada Health District mobile food vendor permit',
      category: 'permits',
      required: true,
      frequency: 'Annual',
      fileSize: '2.1 MB',
      lastUpdated: '2026-01-01',
      downloadUrl: '#',
      officialLink: 'https://www.southernnevadahealthdistrict.org/permits-and-regulations/food-establishments/',
    },
    {
      id: '2',
      title: 'Business License Application',
      description: 'Clark County business license for mobile food vendors',
      category: 'business',
      required: true,
      frequency: 'Annual',
      fileSize: '1.8 MB',
      lastUpdated: '2025-12-15',
      downloadUrl: '#',
      officialLink: 'https://www.clarkcountynv.gov/government/departments/business_license/index.php',
    },
    {
      id: '3',
      title: 'Fire Safety Inspection Checklist',
      description: 'Required fire safety equipment and inspection documentation',
      category: 'safety',
      required: true,
      frequency: 'Annual',
      fileSize: '856 KB',
      lastUpdated: '2026-01-10',
      downloadUrl: '#',
      officialLink: 'https://www.clarkcountynv.gov/government/departments/fire_department/',
    },
    {
      id: '4',
      title: 'Food Handler Card Registration',
      description: 'Nevada Food Handler Safety Training Card application',
      category: 'health',
      required: true,
      frequency: 'Every 3 years',
      fileSize: '1.2 MB',
      lastUpdated: '2025-11-20',
      downloadUrl: '#',
      officialLink: 'https://www.southernnevadahealthdistrict.org/permits-and-regulations/food-handler-cards/',
    },
    {
      id: '5',
      title: 'Sales Tax Permit Application',
      description: 'Nevada Department of Taxation sales tax permit for food sales',
      category: 'tax',
      required: true,
      frequency: 'One-time',
      fileSize: '1.5 MB',
      lastUpdated: '2025-09-30',
      downloadUrl: '#',
      officialLink: 'https://tax.nv.gov/',
    },
    {
      id: '6',
      title: 'Vehicle Registration & Insurance',
      description: 'Nevada DMV vehicle registration and proof of insurance requirements',
      category: 'vehicle',
      required: true,
      frequency: 'Annual',
      fileSize: '980 KB',
      lastUpdated: '2026-01-05',
      downloadUrl: '#',
      officialLink: 'https://dmv.nv.gov/',
    },
    {
      id: '7',
      title: 'Propane Tank Certification Form',
      description: 'Documentation for propane tank inspection and certification',
      category: 'safety',
      required: true,
      frequency: 'Annual',
      fileSize: '640 KB',
      lastUpdated: '2025-10-12',
      downloadUrl: '#',
      officialLink: 'https://www.clarkcountynv.gov/government/departments/fire_department/',
    },
    {
      id: '8',
      title: 'Commissary Agreement Template',
      description: 'Agreement with licensed commissary for food preparation and storage',
      category: 'health',
      required: true,
      frequency: 'As needed',
      fileSize: '450 KB',
      lastUpdated: '2025-08-15',
      downloadUrl: '#',
      officialLink: 'https://www.southernnevadahealthdistrict.org/',
    },
    {
      id: '9',
      title: 'Special Event Permit Application',
      description: 'Apply for temporary permits for special events and festivals',
      category: 'permits',
      required: false,
      frequency: 'Per event',
      fileSize: '1.1 MB',
      lastUpdated: '2025-12-01',
      downloadUrl: '#',
      officialLink: 'https://www.clarkcountynv.gov/',
    },
    {
      id: '10',
      title: 'Waste Disposal Agreement',
      description: 'Agreement for gray water and waste disposal services',
      category: 'health',
      required: true,
      frequency: 'Annual',
      fileSize: '720 KB',
      lastUpdated: '2025-11-10',
      downloadUrl: '#',
      officialLink: 'https://www.southernnevadahealthdistrict.org/',
    },
    {
      id: '11',
      title: 'Menu Change Notification Form',
      description: 'Notify health department of significant menu changes',
      category: 'health',
      required: false,
      frequency: 'As needed',
      fileSize: '320 KB',
      lastUpdated: '2025-09-20',
      downloadUrl: '#',
      officialLink: 'https://www.southernnevadahealthdistrict.org/',
    },
    {
      id: '12',
      title: 'Equipment List & Certification',
      description: 'NSF-certified equipment list and documentation',
      category: 'safety',
      required: true,
      frequency: 'One-time',
      fileSize: '890 KB',
      lastUpdated: '2025-10-05',
      downloadUrl: '#',
      officialLink: 'https://www.southernnevadahealthdistrict.org/',
    },
  ];

  const filteredForms = forms.filter((form) => {
    const matchesSearch =
      form.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      form.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || form.category === filterCategory;
    const matchesRequired = filterRequired === null || form.required === filterRequired;
    return matchesSearch && matchesCategory && matchesRequired;
  });

  const categoryColors = {
    permits: 'bg-blue-100 text-blue-800 border-blue-300',
    health: 'bg-green-100 text-green-800 border-green-300',
    business: 'bg-purple-100 text-purple-800 border-purple-300',
    safety: 'bg-red-100 text-red-800 border-red-300',
    tax: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    vehicle: 'bg-slate-100 text-slate-800 border-slate-300',
  };

  const categoryLabels = {
    permits: 'Permits',
    health: 'Health',
    business: 'Business',
    safety: 'Safety',
    tax: 'Tax',
    vehicle: 'Vehicle',
  };

  const requiredCount = forms.filter((f) => f.required).length;
  const optionalCount = forms.filter((f) => !f.required).length;

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Total Forms</h3>
          </div>
          <p className="text-3xl font-bold">{forms.length}</p>
          <p className="text-sm opacity-75 mt-1">available downloads</p>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Required</h3>
          </div>
          <p className="text-3xl font-bold">{requiredCount}</p>
          <p className="text-sm opacity-75 mt-1">must have forms</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Download className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Optional</h3>
          </div>
          <p className="text-3xl font-bold">{optionalCount}</p>
          <p className="text-sm opacity-75 mt-1">supplemental forms</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search forms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="pl-10 pr-8 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            >
              <option value="all">All Categories</option>
              <option value="permits">Permits</option>
              <option value="health">Health</option>
              <option value="business">Business</option>
              <option value="safety">Safety</option>
              <option value="tax">Tax</option>
              <option value="vehicle">Vehicle</option>
            </select>
          </div>

          {/* Required Filter */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilterRequired(null)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filterRequired === null
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterRequired(true)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filterRequired === true
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              Required
            </button>
            <button
              onClick={() => setFilterRequired(false)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filterRequired === false
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              Optional
            </button>
          </div>
        </div>
      </div>

      {/* Forms Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {filteredForms.map((form) => (
          <div
            key={form.id}
            className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-3 flex-1">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{form.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{form.description}</p>
                  <div className="flex flex-wrap gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-semibold border ${categoryColors[form.category]}`}>
                      {categoryLabels[form.category]}
                    </span>
                    {form.required && (
                      <span className="px-2 py-1 rounded text-xs font-semibold bg-red-100 text-red-800 border border-red-300 dark:bg-red-900/30 dark:text-red-300">
                        REQUIRED
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Frequency</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{form.frequency}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">File Size</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{form.fileSize}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">Last Updated</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {new Date(form.lastUpdated).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                <Download className="w-4 h-4" />
                Download PDF
              </button>
              <a
                href={form.officialLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-medium text-slate-700 dark:text-slate-300"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {filteredForms.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-lg">
          <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">No forms found matching your criteria</p>
        </div>
      )}
    </div>
  );
}
