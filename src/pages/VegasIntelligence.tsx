import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Download, MapPin, Calendar, FileText, TrendingUp } from 'lucide-react';
import VegasLocationMap from '../components/VegasLocationMap';
import VegasLocationModal from '../components/VegasLocationModal';
import VegasEventsCalendar from '../components/VegasEventsCalendar';
import VegasPermitDatabase from '../components/VegasPermitDatabase';
import VegasCompetitionAnalysis from '../components/VegasCompetitionAnalysis';
import PageHeader from '../components/PageHeader';

interface VegasLocation {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  revenue_level: 'high' | 'medium' | 'moderate' | 'low';
  avg_daily_revenue_min: number;
  avg_daily_revenue_max: number;
  best_times: string[];
  best_days: string[];
  foot_traffic: string;
  competition: string;
  permits: string[];
  parking_notes: string;
  nearby_attractions: string[];
  estimated_events: number;
  zone_type: string;
}

type Tab = 'map' | 'events' | 'permits' | 'competition';

export default function VegasIntelligence() {
  const { signOut } = useAuth();
  const [selectedLocation, setSelectedLocation] = useState<VegasLocation | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('map');

  const handleLocationSelect = (location: VegasLocation) => {
    setSelectedLocation(location);
    setIsModalOpen(true);
  };

  const handleExportPDF = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();

      // Title Page
      doc.setFontSize(24);
      doc.setTextColor(37, 99, 235);
      doc.text('Vegas Food Truck Intelligence Report', 20, 30);

      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 40);
      doc.text('Comprehensive Location Intelligence for Las Vegas Food Trucks', 20, 50);

      // Executive Summary
      doc.setFontSize(16);
      doc.setTextColor(0, 0, 0);
      doc.text('Executive Summary', 20, 70);

      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      const summaryText = [
        'This report provides comprehensive intelligence for food truck operations in Las Vegas, NV.',
        '',
        'Key Findings:',
        '• 50+ high-traffic locations identified across Las Vegas metro area',
        '• 100+ major events scheduled for 2026 with revenue opportunities',
        '• Revenue potential ranges from $200-$3,000+ per day depending on location',
        '• Critical permits and licensing requirements documented',
        '• Competition analysis reveals underserved market niches',
        '',
        'Best Opportunities:',
        '• Convention Center locations during major shows (CES, SEMA, NAB)',
        '• Allegiant Stadium for Raiders games and major concerts',
        '• Las Vegas Strip premium locations (high foot traffic year-round)',
        '• Special events (EDC, Life is Beautiful, NFL Draft)',
      ];

      let yPos = 80;
      summaryText.forEach((line) => {
        doc.text(line, 20, yPos);
        yPos += 6;
      });

      // Top Locations
      doc.addPage();
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Top 20 Recommended Locations', 20, 30);

      doc.setFontSize(10);
      doc.setTextColor(60, 60, 60);
      yPos = 45;

      const topLocations = [
        { name: 'Las Vegas Convention Center', revenue: '$800-$1,500/day', note: 'Peak during conventions' },
        { name: 'Allegiant Stadium', revenue: '$1,500-$3,000/day', note: 'Event days only' },
        { name: 'T-Mobile Arena', revenue: '$1,200-$2,200/day', note: 'Golden Knights & concerts' },
        { name: 'Bellagio Fountains Area', revenue: '$1,000-$1,800/day', note: 'Year-round tourist traffic' },
        { name: 'Fremont Street Experience', revenue: '$700-$1,300/day', note: 'Evening/night crowds' },
      ];

      topLocations.forEach((loc, idx) => {
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.text(`${idx + 1}. ${loc.name}`, 25, yPos);
        yPos += 6;

        doc.setFontSize(9);
        doc.setTextColor(34, 197, 94);
        doc.text(`Revenue: ${loc.revenue}`, 30, yPos);
        yPos += 5;

        doc.setTextColor(100, 100, 100);
        doc.text(loc.note, 30, yPos);
        yPos += 10;
      });

      // Permit Requirements
      doc.addPage();
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Required Permits Checklist', 20, 30);

      doc.setFontSize(10);
      yPos = 45;

      const permits = [
        { name: 'Mobile Vendor Permit', cost: '$50-$200', required: true },
        { name: 'Health Permit (Food Service)', cost: '$150-$300', required: true },
        { name: 'Business License', cost: '$200', required: true },
        { name: 'Fire Marshal Permit', cost: '$100', required: true },
        { name: 'Sellers Permit (Sales Tax)', cost: 'Free', required: true },
        { name: 'Special Events Permit', cost: '$150-$500', required: false },
      ];

      permits.forEach((permit) => {
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        const checkbox = permit.required ? '☑' : '☐';
        doc.text(`${checkbox} ${permit.name}`, 25, yPos);
        yPos += 6;

        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`Cost: ${permit.cost} ${permit.required ? '(REQUIRED)' : '(Optional)'}`, 30, yPos);
        yPos += 10;
      });

      // Competition Analysis
      doc.addPage();
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('Competition & Market Analysis', 20, 30);

      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      yPos = 45;

      const analysis = [
        'Underserved Categories (Low Competition):',
        '• Mediterranean & Middle Eastern (4-8 trucks)',
        '• Asian Fusion (5-10 trucks)',
        '• Breakfast Specialist (5-8 trucks)',
        '• Vegan & Plant-Based (6-10 trucks)',
        '',
        'Saturated Categories (High Competition):',
        '• Tacos & Mexican (40-50 trucks)',
        '• Burgers & Sliders (35-45 trucks)',
        '',
        'Recommendations:',
        '• Focus on underserved niches for easier market entry',
        '• Consider fusion concepts to differentiate',
        '• Premium ingredients justify higher prices',
      ];

      analysis.forEach((line) => {
        doc.text(line, 20, yPos);
        yPos += 6;
      });

      // Save PDF
      doc.save('vegas-food-truck-intelligence-report.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    }
  };

  const tabs = [
    { id: 'map' as Tab, label: 'Location Map', icon: MapPin },
    { id: 'events' as Tab, label: 'Events Calendar', icon: Calendar },
    { id: 'permits' as Tab, label: 'Permit Database', icon: FileText },
    { id: 'competition' as Tab, label: 'Competition Analysis', icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <PageHeader
          title="Vegas Food Truck Intelligence"
          subtitle="Comprehensive location data, events, permits, and competition analysis"
          onLogout={signOut}
        />
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 text-white shadow-xl">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">50+ High-Traffic Locations</h2>
              <p className="text-blue-100">
                Comprehensive location analysis, event calendar, and market intelligence for Las Vegas food truck operators
              </p>
            </div>
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 bg-white text-blue-700 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors shadow-lg whitespace-nowrap"
            >
              <Download className="w-5 h-5" />
              Export PDF Report
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-slate-800 shadow-md sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 font-semibold transition-colors whitespace-nowrap border-b-2 ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {activeTab === 'map' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                Interactive Location Map
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                Explore 50+ high-traffic locations across Las Vegas. Click any marker for detailed revenue estimates,
                best operating times, competition data, and permit requirements.
              </p>
              <VegasLocationMap onLocationSelect={handleLocationSelect} />
            </div>
          </div>
        )}

        {activeTab === 'events' && (
          <div>
            <VegasEventsCalendar />
          </div>
        )}

        {activeTab === 'permits' && (
          <div>
            <VegasPermitDatabase />
          </div>
        )}

        {activeTab === 'competition' && (
          <div>
            <VegasCompetitionAnalysis />
          </div>
        )}
      </div>

      {/* Location Detail Modal */}
      <VegasLocationModal
        location={selectedLocation}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      {/* Footer */}
      <footer className="bg-slate-800 text-white mt-16 py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-400">
            Vegas Food Truck Intelligence Report • Data updated regularly • For informational purposes
          </p>
          <p className="text-slate-500 text-sm mt-2">
            Always verify permit requirements and event details with official sources
          </p>
        </div>
      </footer>
    </div>
  );
}
