import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import { Icon, LatLngExpression } from 'leaflet';
import { MapPin } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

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

interface VegasLocationMapProps {
  onLocationSelect?: (location: VegasLocation) => void;
}

const revenueColors = {
  high: '#ef4444', // Red
  medium: '#f97316', // Orange
  moderate: '#eab308', // Yellow
  low: '#3b82f6', // Blue
};

const revenueLabels = {
  high: 'High Revenue ($800-$1,500/day)',
  medium: 'Medium Revenue ($400-$800/day)',
  moderate: 'Moderate Revenue ($200-$400/day)',
  low: 'Lower Revenue (<$200/day)',
};

export default function VegasLocationMap({ onLocationSelect }: VegasLocationMapProps) {
  const [locations, setLocations] = useState<VegasLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const center: LatLngExpression = [36.1699, -115.1398]; // Las Vegas center

  useEffect(() => {
    async function fetchLocations() {
      try {
        const { supabase } = await import('../lib/supabase');
        const { data, error: fetchError } = await supabase
          .from('vegas_locations')
          .select('*')
          .order('revenue_level', { ascending: false });

        if (fetchError) throw fetchError;
        setLocations(data || []);
      } catch (err) {
        console.error('Error fetching locations:', err);
        setError('Failed to load locations');
      } finally {
        setLoading(false);
      }
    }

    fetchLocations();
  }, []);

  const createCustomIcon = (color: string) => {
    return new Icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(`
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="2">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
          <circle cx="12" cy="10" r="3" fill="white"></circle>
        </svg>
      `)}`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });
  };

  if (loading) {
    return (
      <div className="w-full h-[600px] bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading Vegas locations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-[600px] bg-red-50 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
        <div className="text-center text-red-600 dark:text-red-400">
          <MapPin className="w-12 h-12 mx-auto mb-4" />
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[600px] relative">
      {/* Map Legend */}
      <div className="absolute top-4 right-4 z-[1000] bg-white dark:bg-slate-800 rounded-lg shadow-lg p-4">
        <h3 className="font-semibold text-sm mb-3 text-slate-900 dark:text-white">Revenue Zones</h3>
        {Object.entries(revenueLabels).map(([level, label]) => (
          <div key={level} className="flex items-center gap-2 mb-2 text-sm">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: revenueColors[level as keyof typeof revenueColors] }}
            />
            <span className="text-slate-700 dark:text-slate-300">{label}</span>
          </div>
        ))}
      </div>

      {/* Map Stats */}
      <div className="absolute top-4 left-4 z-[1000] bg-white dark:bg-slate-800 rounded-lg shadow-lg p-4">
        <div className="text-sm">
          <p className="font-semibold text-slate-900 dark:text-white mb-1">Total Locations</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{locations.length}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Click markers for details</p>
        </div>
      </div>

      <MapContainer
        center={center}
        zoom={11}
        style={{ height: '100%', width: '100%', borderRadius: '0.5rem' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Heat zones (circles) */}
        {locations.map((location) => (
          <Circle
            key={`circle-${location.id}`}
            center={[location.lat, location.lng]}
            radius={location.revenue_level === 'high' ? 500 : location.revenue_level === 'medium' ? 350 : 250}
            pathOptions={{
              fillColor: revenueColors[location.revenue_level],
              fillOpacity: 0.15,
              color: revenueColors[location.revenue_level],
              weight: 1,
              opacity: 0.3,
            }}
          />
        ))}

        {/* Location markers */}
        {locations.map((location) => (
          <Marker
            key={location.id}
            position={[location.lat, location.lng]}
            icon={createCustomIcon(revenueColors[location.revenue_level])}
            eventHandlers={{
              click: () => onLocationSelect?.(location),
            }}
          >
            <Popup maxWidth={350} className="custom-popup">
              <div className="p-2">
                <h3 className="font-bold text-lg mb-2 text-slate-900">{location.name}</h3>
                <p className="text-sm text-slate-600 mb-3">{location.address}</p>

                <div className="space-y-2 text-sm">
                  <div className="bg-green-50 border border-green-200 rounded p-2">
                    <p className="font-semibold text-green-900">
                      ${location.avg_daily_revenue_min}-${location.avg_daily_revenue_max}/day
                    </p>
                  </div>

                  <div>
                    <p className="font-semibold text-slate-700">Best Times:</p>
                    <p className="text-slate-600">{location.best_times.join(', ')}</p>
                  </div>

                  <div>
                    <p className="font-semibold text-slate-700">Best Days:</p>
                    <p className="text-slate-600">{location.best_days.join(', ')}</p>
                  </div>

                  <div>
                    <p className="font-semibold text-slate-700">Foot Traffic:</p>
                    <p className="text-slate-600">{location.foot_traffic}</p>
                  </div>

                  <div>
                    <p className="font-semibold text-slate-700">Competition:</p>
                    <p className="text-slate-600">{location.competition}</p>
                  </div>

                  <button
                    onClick={() => onLocationSelect?.(location)}
                    className="w-full mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    View Full Details
                  </button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
