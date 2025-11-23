import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Calendar, FileText, Download, ArrowLeft, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface EventBlueprintProps {
  onBack: () => void;
  onNavigateToPricing?: () => void;
  onNavigateToLogin?: () => void;
}

interface VegasEvent {
  id: string;
  name: string;
  category: string;
  description: string;
  dates: string;
  location: string;
  attendance: string;
  requirements: string[];
  deadlines: string;
}

const VEGAS_EVENTS: VegasEvent[] = [
  {
    id: 'life-is-beautiful',
    name: 'Life is Beautiful',
    category: 'Music Festival',
    description: 'Annual music, food, and art festival in Downtown Las Vegas',
    dates: 'September (3 days)',
    location: 'Downtown Las Vegas',
    attendance: '175,000+',
    requirements: [
      'Health permit current within 30 days',
      'Mobile food facility permit',
      'Proof of general liability insurance ($2M minimum)',
      'Fire extinguisher certification',
      'Menu with detailed pricing',
      'Photos of truck exterior and service window'
    ],
    deadlines: 'Applications due May 1st for September event'
  },
  {
    id: 'edc-vegas',
    name: 'Electric Daisy Carnival (EDC)',
    category: 'Music Festival',
    description: 'Massive electronic dance music festival at Las Vegas Motor Speedway',
    dates: 'May (3 days)',
    location: 'Las Vegas Motor Speedway',
    attendance: '525,000+',
    requirements: [
      'Clark County health permit',
      'Mobile food vendor permit',
      'General liability insurance ($5M minimum)',
      'Vehicle registration and inspection',
      'Detailed menu with allergen information',
      'Staff food handler cards',
      'Generator noise compliance certification'
    ],
    deadlines: 'Applications due February 1st for May event'
  },
  {
    id: 'nascar-race-weekend',
    name: 'NASCAR Race Weekend',
    category: 'Sports Event',
    description: 'NASCAR Cup Series races at Las Vegas Motor Speedway',
    dates: 'March and October',
    location: 'Las Vegas Motor Speedway',
    attendance: '100,000+ per day',
    requirements: [
      'Nevada health permit',
      'Mobile food service permit',
      'Liability insurance ($2M minimum)',
      'Menu board with pricing',
      'Health inspection within 15 days',
      'Equipment list and electrical requirements'
    ],
    deadlines: 'Rolling applications, 45 days before event preferred'
  },
  {
    id: 'golden-knights-games',
    name: 'Golden Knights Home Games',
    category: 'Sports Event',
    description: 'NHL hockey games at T-Mobile Arena',
    dates: 'October - April (41 home games)',
    location: 'T-Mobile Arena',
    attendance: '18,000+ per game',
    requirements: [
      'Clark County health permit',
      'Mobile food permit',
      'General liability insurance ($1M minimum)',
      'Menu approval from venue',
      'Background check for drivers',
      'Arena-specific parking permit'
    ],
    deadlines: 'Season applications due August 1st'
  },
  {
    id: 'first-friday',
    name: 'First Friday Arts District',
    category: 'Arts & Culture',
    description: 'Monthly arts festival in Las Vegas Arts District',
    dates: 'First Friday of every month',
    location: 'Las Vegas Arts District',
    attendance: '10,000+',
    requirements: [
      'Southern Nevada Health District permit',
      'Mobile food vendor license',
      'Liability insurance ($1M minimum)',
      'Monthly vendor fee ($150)',
      'Approved menu items',
      'Fire safety equipment'
    ],
    deadlines: 'Apply by 15th of prior month'
  }
];

export default function EventBlueprint({ onBack, onNavigateToPricing, onNavigateToLogin }: EventBlueprintProps) {
  const { user } = useAuth();
  const [selectedEvent, setSelectedEvent] = useState<VegasEvent | null>(null);
  const [truckName, setTruckName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [menuDescription, setMenuDescription] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generatedApplication, setGeneratedApplication] = useState('');
  const [hasAccess, setHasAccess] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);

  useEffect(() => {
    checkUserAccess();
  }, [user]);

  const checkUserAccess = async () => {
    if (!user) {
      setCheckingAccess(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('purchases')
        .select('product_name')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .in('product_name', ['Event Blueprint', 'Empire Starter Bundle'])
        .maybeSingle();

      if (!error && data) {
        setHasAccess(true);
      }
    } catch (error) {
      console.error('Error checking access:', error);
    } finally {
      setCheckingAccess(false);
    }
  };

  const generateApplication = async () => {
    if (!selectedEvent) return;

    setGenerating(true);

    // Simulate application generation
    await new Promise(resolve => setTimeout(resolve, 2000));

    const application = `
EVENT VENDOR APPLICATION
${selectedEvent.name}
${selectedEvent.dates}

VENDOR INFORMATION
Business Name: ${truckName}
Contact Person: ${contactName}
Email: ${contactEmail}
Phone: ${contactPhone}

MENU DESCRIPTION
${menuDescription}

REQUIREMENTS CHECKLIST
${selectedEvent.requirements.map((req, idx) => `${idx + 1}. ${req}`).join('\n')}

APPLICATION NOTES
- Event: ${selectedEvent.name}
- Location: ${selectedEvent.location}
- Expected Attendance: ${selectedEvent.attendance}
- Deadline: ${selectedEvent.deadlines}

NEXT STEPS
1. Complete all requirements listed above
2. Gather supporting documentation
3. Submit application before deadline
4. Follow up 2 weeks after submission
5. Prepare for health inspection if approved

ADDITIONAL INFORMATION
${selectedEvent.description}

For questions, contact the event organizer directly.
Application generated on ${new Date().toLocaleDateString()}
    `.trim();

    setGeneratedApplication(application);
    setGenerating(false);
  };

  const downloadApplication = () => {
    const blob = new Blob([generatedApplication], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedEvent?.name.replace(/\s+/g, '-')}-application.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (checkingAccess) {
    return (
      <div className="min-h-screen bg-vegas-gradient flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-vegas-neon-cyan animate-spin mx-auto mb-4" />
          <p className="text-gray-300">Checking access...</p>
        </div>
      </div>
    );
  }

  // Not logged in - redirect to login
  if (!user) {
    return (
      <div className="min-h-screen bg-vegas-gradient flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-vegas-dark-deep rounded-2xl shadow-2xl p-8 border border-vegas-neon-cyan/30 text-center">
          <AlertCircle className="w-16 h-16 text-vegas-neon-cyan mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-4">Login Required</h2>
          <p className="text-gray-300 mb-6">
            Please log in or create an account to access the Event Blueprint.
          </p>
          <div className="flex gap-4">
            <button
              onClick={onBack}
              className="flex-1 px-6 py-3 bg-vegas-dark border border-gray-600 text-gray-300 font-semibold rounded-lg hover:bg-vegas-dark-deep hover:border-vegas-neon-cyan/50 transition"
            >
              Go Back
            </button>
            <button
              onClick={() => {
                if (onNavigateToLogin) {
                  onNavigateToLogin();
                } else {
                  window.history.pushState({}, '', '/login');
                  window.location.reload();
                }
              }}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan text-black font-bold rounded-lg hover:shadow-neon-green transition"
            >
              Log In
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Logged in but no access - show purchase option
  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-vegas-gradient flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-vegas-dark-deep rounded-2xl shadow-2xl p-8 border border-vegas-neon-pink/30 text-center">
          <AlertCircle className="w-16 h-16 text-vegas-neon-pink mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-4">Access Required</h2>
          <p className="text-gray-300 mb-6">
            You need to purchase the Event Blueprint or Empire Starter Bundle to access this feature.
          </p>
          <div className="flex gap-4">
            <button
              onClick={onBack}
              className="flex-1 px-6 py-3 bg-vegas-dark border border-gray-600 text-gray-300 font-semibold rounded-lg hover:bg-vegas-dark-deep hover:border-vegas-neon-cyan/50 transition"
            >
              Go Back
            </button>
            <button
              onClick={() => {
                if (onNavigateToPricing) {
                  onNavigateToPricing();
                } else {
                  window.history.pushState({}, '', '/pricing');
                  window.location.reload();
                }
              }}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan text-black font-bold rounded-lg hover:shadow-neon-green transition"
            >
              View Pricing
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-vegas-gradient py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-gray-300 hover:text-vegas-neon-cyan transition"
        >
          <ArrowLeft size={20} />
          Back to Dashboard
        </button>

        <div className="bg-vegas-dark-deep rounded-2xl shadow-2xl border border-vegas-neon-cyan/20 p-8 mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-gradient-to-br from-vegas-neon-green to-vegas-neon-cyan p-3 rounded-xl">
              <Calendar className="w-8 h-8 text-black" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Event Blueprint</h1>
              <p className="text-gray-400">Generate event applications in seconds</p>
            </div>
          </div>

          {!generatedApplication ? (
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold text-white mb-4">Select Event</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {VEGAS_EVENTS.map((event) => (
                    <button
                      key={event.id}
                      onClick={() => setSelectedEvent(event)}
                      className={`p-4 rounded-lg border-2 text-left transition ${
                        selectedEvent?.id === event.id
                          ? 'border-vegas-neon-cyan bg-vegas-neon-cyan/10'
                          : 'border-gray-600 hover:border-vegas-neon-cyan/50'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-white">{event.name}</h3>
                        {selectedEvent?.id === event.id && (
                          <CheckCircle2 className="w-5 h-5 text-vegas-neon-cyan flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-sm text-vegas-neon-cyan mb-1">{event.category}</p>
                      <p className="text-sm text-gray-400 mb-2">{event.dates}</p>
                      <p className="text-xs text-gray-500">{event.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {selectedEvent && (
                <>
                  <div className="bg-vegas-dark rounded-lg p-6 border border-vegas-neon-cyan/20">
                    <h3 className="text-lg font-bold text-white mb-3">Event Details</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Location:</span>
                        <span className="text-white">{selectedEvent.location}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Attendance:</span>
                        <span className="text-white">{selectedEvent.attendance}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Deadline:</span>
                        <span className="text-vegas-neon-pink">{selectedEvent.deadlines}</span>
                      </div>
                    </div>
                    <div className="mt-4">
                      <h4 className="text-white font-semibold mb-2">Requirements:</h4>
                      <ul className="space-y-1 text-xs text-gray-400">
                        {selectedEvent.requirements.map((req, idx) => (
                          <li key={idx}>• {req}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-white mb-4">Your Information</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Truck Name
                        </label>
                        <input
                          type="text"
                          value={truckName}
                          onChange={(e) => setTruckName(e.target.value)}
                          className="w-full px-4 py-3 bg-vegas-dark border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-vegas-neon-cyan focus:ring-2 focus:ring-vegas-neon-cyan/20"
                          placeholder="Tacos El Gordo"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Contact Name
                        </label>
                        <input
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          className="w-full px-4 py-3 bg-vegas-dark border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-vegas-neon-cyan focus:ring-2 focus:ring-vegas-neon-cyan/20"
                          placeholder="John Smith"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Email
                        </label>
                        <input
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          className="w-full px-4 py-3 bg-vegas-dark border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-vegas-neon-cyan focus:ring-2 focus:ring-vegas-neon-cyan/20"
                          placeholder="john@tacosdelgordo.com"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Phone
                        </label>
                        <input
                          type="tel"
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          className="w-full px-4 py-3 bg-vegas-dark border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-vegas-neon-cyan focus:ring-2 focus:ring-vegas-neon-cyan/20"
                          placeholder="(702) 555-0123"
                          required
                        />
                      </div>
                    </div>
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Menu Description
                      </label>
                      <textarea
                        value={menuDescription}
                        onChange={(e) => setMenuDescription(e.target.value)}
                        rows={4}
                        className="w-full px-4 py-3 bg-vegas-dark border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-vegas-neon-cyan focus:ring-2 focus:ring-vegas-neon-cyan/20"
                        placeholder="Describe your menu items, specialties, and pricing..."
                        required
                      />
                    </div>
                  </div>

                  <button
                    onClick={generateApplication}
                    disabled={generating || !truckName || !contactName || !contactEmail || !contactPhone || !menuDescription}
                    className="w-full bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan text-black font-bold py-4 px-6 rounded-lg shadow-neon-green hover:shadow-neon-cyan transition hover:scale-105 transform disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="animate-spin" size={20} />
                        <span>Generating Application...</span>
                      </>
                    ) : (
                      <>
                        <FileText size={20} />
                        <span>Generate Application</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-green-500/10 border border-green-500/50 rounded-lg p-4 flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />
                <div>
                  <p className="text-green-400 font-semibold">Application Generated!</p>
                  <p className="text-sm text-gray-400">Your application is ready to download and submit.</p>
                </div>
              </div>

              <div className="bg-vegas-dark rounded-lg p-6 border border-vegas-neon-cyan/20">
                <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono max-h-96 overflow-y-auto">
                  {generatedApplication}
                </pre>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setGeneratedApplication('');
                    setSelectedEvent(null);
                    setTruckName('');
                    setContactName('');
                    setContactEmail('');
                    setContactPhone('');
                    setMenuDescription('');
                  }}
                  className="flex-1 px-6 py-3 bg-vegas-dark border border-gray-600 text-gray-300 font-semibold rounded-lg hover:bg-vegas-dark-deep hover:border-vegas-neon-cyan/50 transition"
                >
                  Generate Another
                </button>
                <button
                  onClick={downloadApplication}
                  className="flex-1 bg-gradient-to-r from-vegas-neon-green to-vegas-neon-cyan text-black font-bold py-3 px-6 rounded-lg shadow-neon-green hover:shadow-neon-cyan transition hover:scale-105 transform flex items-center justify-center gap-2"
                >
                  <Download size={20} />
                  <span>Download Application</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="bg-vegas-dark-deep rounded-2xl shadow-2xl border border-vegas-neon-cyan/20 p-6">
          <h2 className="text-xl font-bold text-white mb-4">Available Events</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {VEGAS_EVENTS.map((event) => (
              <div
                key={event.id}
                className="bg-vegas-dark rounded-lg p-4 border border-gray-600"
              >
                <h3 className="font-bold text-white mb-1">{event.name}</h3>
                <p className="text-xs text-vegas-neon-cyan mb-2">{event.category}</p>
                <p className="text-xs text-gray-400">{event.dates}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
