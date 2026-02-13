import { useState } from 'react';
import { BookOpen, Video, HelpCircle, Download, ExternalLink, CheckCircle, PlayCircle } from 'lucide-react';

interface Resource {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'guide' | 'faq' | 'checklist';
  category: 'permits' | 'health' | 'safety' | 'operations' | 'best-practices';
  duration?: string;
  views?: number;
  lastUpdated: string;
  thumbnail?: string;
  downloadUrl?: string;
  videoUrl?: string;
}

export default function EducationalResources() {
  const [activeTab, setActiveTab] = useState<'all' | 'video' | 'guide' | 'faq' | 'checklist'>('all');
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);

  const resources: Resource[] = [
    {
      id: '1',
      title: 'Complete Health Permit Application Walkthrough',
      description: 'Step-by-step video guide on applying for your SNHD mobile food permit',
      type: 'video',
      category: 'permits',
      duration: '12:34',
      views: 2847,
      lastUpdated: '2026-01-05',
    },
    {
      id: '2',
      title: 'Food Safety Temperature Guide',
      description: 'Essential temperature requirements for safe food handling and storage',
      type: 'guide',
      category: 'health',
      lastUpdated: '2025-12-20',
      downloadUrl: '#',
    },
    {
      id: '3',
      title: 'Pre-Opening Inspection Checklist',
      description: 'Complete checklist to prepare for your health department inspection',
      type: 'checklist',
      category: 'health',
      lastUpdated: '2025-12-15',
      downloadUrl: '#',
    },
    {
      id: '4',
      title: 'Fire Safety Equipment Training',
      description: 'Proper use and maintenance of fire extinguishers and suppression systems',
      type: 'video',
      category: 'safety',
      duration: '8:45',
      views: 1923,
      lastUpdated: '2025-11-30',
    },
    {
      id: '5',
      title: 'Daily Operations Best Practices',
      description: 'Recommended daily routines for compliance and efficiency',
      type: 'guide',
      category: 'operations',
      lastUpdated: '2025-12-01',
      downloadUrl: '#',
    },
    {
      id: '6',
      title: 'Waste Management & Gray Water Disposal',
      description: 'Proper procedures for waste disposal and gray water management',
      type: 'video',
      category: 'health',
      duration: '10:15',
      views: 1645,
      lastUpdated: '2025-11-22',
    },
    {
      id: '7',
      title: 'Equipment Maintenance Schedule',
      description: 'Recommended maintenance intervals for all food truck equipment',
      type: 'checklist',
      category: 'operations',
      lastUpdated: '2025-11-10',
      downloadUrl: '#',
    },
    {
      id: '8',
      title: 'Commissary Requirements Explained',
      description: 'Understanding and selecting a licensed commissary kitchen',
      type: 'guide',
      category: 'permits',
      lastUpdated: '2025-10-28',
      downloadUrl: '#',
    },
  ];

  const faqs = [
    {
      id: 'faq1',
      question: 'How often do I need to renew my health permit?',
      answer:
        'The Southern Nevada Health District mobile food permit must be renewed annually. You will receive a renewal notice 30-60 days before expiration. Make sure to submit your renewal application and payment at least 2 weeks before expiration to avoid operating without a valid permit.',
    },
    {
      id: 'faq2',
      question: 'What temperature should I keep hot food at?',
      answer:
        'Hot foods must be maintained at 135°F (57°C) or above at all times during holding and service. Use a calibrated thermometer to verify temperatures regularly. If food drops below this temperature, it must be reheated to 165°F before serving or discarded.',
    },
    {
      id: 'faq3',
      question: 'Do I need a commissary if I have a food truck?',
      answer:
        'Yes, Clark County requires all mobile food vendors to have a written agreement with a licensed commissary. The commissary is where you must store food, prepare certain items, clean equipment, and dispose of waste. You cannot use your home kitchen as a commissary.',
    },
    {
      id: 'faq4',
      question: 'How often should fire extinguishers be inspected?',
      answer:
        'Fire extinguishers must be inspected annually by a certified technician. You should also perform monthly visual checks to ensure the pressure gauge is in the green zone, the pin and seal are intact, and there is no visible damage. Keep inspection tags up to date.',
    },
    {
      id: 'faq5',
      question: 'What happens if I fail a health inspection?',
      answer:
        'Minor violations typically require correction within a specified timeframe (usually 24-72 hours) with a follow-up inspection. Critical violations may result in immediate closure until corrected. Always work cooperatively with inspectors and address issues promptly.',
    },
    {
      id: 'faq6',
      question: 'Can I operate in residential neighborhoods?',
      answer:
        'Operating in residential areas requires special permits and varies by location. Most food trucks operate in designated commercial zones, special events, or private property with permission. Check Clark County zoning regulations and obtain necessary permits before operating.',
    },
    {
      id: 'faq7',
      question: 'How do I handle a customer food poisoning complaint?',
      answer:
        'Document everything: what they ate, when, symptoms, and contact information. Notify your insurance company immediately. Preserve any remaining food samples. Cooperate fully with health department investigations. Review your food handling procedures to identify any gaps.',
    },
    {
      id: 'faq8',
      question: 'What is the handwashing sink requirement?',
      answer:
        'You must have a dedicated handwashing sink separate from food prep sinks. It must have hot and cold running water, soap dispenser, single-use towels, and a waste receptacle. The sink cannot be used for any food preparation or equipment washing.',
    },
  ];

  const filteredResources =
    activeTab === 'all' ? resources : resources.filter((r) => r.type === activeTab);

  const categoryColors = {
    permits: 'bg-blue-100 text-blue-800 border-blue-300',
    health: 'bg-green-100 text-green-800 border-green-300',
    safety: 'bg-red-100 text-red-800 border-red-300',
    operations: 'bg-purple-100 text-purple-800 border-purple-300',
    'best-practices': 'bg-yellow-100 text-yellow-800 border-yellow-300',
  };

  const typeIcons = {
    video: <Video className="w-5 h-5 text-red-600" />,
    guide: <BookOpen className="w-5 h-5 text-blue-600" />,
    faq: <HelpCircle className="w-5 h-5 text-purple-600" />,
    checklist: <CheckCircle className="w-5 h-5 text-green-600" />,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
        <div className="flex items-start gap-4">
          <BookOpen className="w-8 h-8 text-blue-600 dark:text-blue-400 flex-shrink-0" />
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              Educational Resources
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              Learn everything you need to know about operating a compliant food truck in Clark County
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
            activeTab === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
          }`}
        >
          All Resources
        </button>
        <button
          onClick={() => setActiveTab('video')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
            activeTab === 'video'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
          }`}
        >
          <Video className="w-4 h-4" />
          Videos
        </button>
        <button
          onClick={() => setActiveTab('guide')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
            activeTab === 'guide'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Guides
        </button>
        <button
          onClick={() => setActiveTab('checklist')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
            activeTab === 'checklist'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          Checklists
        </button>
      </div>

      {/* Resources Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {filteredResources.map((resource) => (
          <div
            key={resource.id}
            className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-shadow"
          >
            {/* Thumbnail or Icon */}
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-8 flex items-center justify-center">
              {typeIcons[resource.type]}
              {resource.type === 'video' && resource.duration && (
                <div className="absolute top-4 right-4 bg-black/70 text-white px-2 py-1 rounded text-sm font-medium">
                  {resource.duration}
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="flex items-start gap-3 mb-3">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{resource.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{resource.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <span className={`px-2 py-1 rounded text-xs font-semibold border ${categoryColors[resource.category]}`}>
                  {resource.category.replace('-', ' ').toUpperCase()}
                </span>
                {resource.views && (
                  <span className="text-xs text-slate-500 dark:text-slate-400">{resource.views.toLocaleString()} views</span>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-4">
                <span>Updated {new Date(resource.lastUpdated).toLocaleDateString()}</span>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                {resource.type === 'video' ? (
                  <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium">
                    <PlayCircle className="w-4 h-4" />
                    Watch Video
                  </button>
                ) : (
                  <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                )}
                <button className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                  <ExternalLink className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* FAQ Section */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <HelpCircle className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq) => (
            <div
              key={faq.id}
              className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden"
            >
              <button
                onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                className="w-full px-6 py-4 flex items-center justify-between bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-left"
              >
                <span className="font-semibold text-slate-900 dark:text-white pr-4">{faq.question}</span>
                <svg
                  className={`w-5 h-5 text-slate-400 transition-transform flex-shrink-0 ${
                    expandedFaq === faq.id ? 'transform rotate-180' : ''
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {expandedFaq === faq.id && (
                <div className="px-6 py-4 bg-white dark:bg-slate-800">
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Help Banner */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <div className="flex items-start gap-4">
          <HelpCircle className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-bold text-blue-900 dark:text-blue-100 mb-2">Still Have Questions?</h3>
            <p className="text-sm text-blue-800 dark:text-blue-200 mb-4">
              Our compliance team is here to help you navigate Clark County regulations
            </p>
            <div className="flex gap-3">
              <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                Schedule 1-on-1 Consultation
              </button>
              <button className="px-6 py-2 border border-blue-300 dark:border-blue-700 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors font-medium text-blue-700 dark:text-blue-300">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
