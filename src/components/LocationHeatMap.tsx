import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Circle, Popup, Marker } from 'react-leaflet';
import { useAuth } from '@/hooks/useAuth';
import { getLocationPerformance, startLocationTracking, stopLocationTracking, isLocationTrackingActive } from '@/lib/gpsTracker';
import { MapPin, TrendingUp, Calendar, DollarSign, Navigation } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

interface LocationPerformance {
  id: string;
  location_name: string;
  address: string;
  latitude: number;
  longitude: number;
  total_revenue: number;
  total_days_worked: number;
  avg_daily_revenue: number;
  best_day_of_week: number;
  last_worked_at: string;
}

export function LocationHeatMap() {
  const { user } = useAuth();
  const [locations, setLocations] = useState<LocationPerformance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [_selectedLocation, setSelectedLocation] = useState<LocationPerformance | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [currentPosition, setCurrentPosition] = useState<[number, number] | null>(null);

  useEffect(() => {
    loadLocations();
    setIsTracking(isLocationTrackingActive());
  }, [user]);

  async function loadLocations() {
    if (!user) return;

    setIsLoading(true);
    try {
      const data = await getLocationPerformance(user.id);
      setLocations(data);
    } catch (error) {
      console.error('Failed to load locations:', error);
    } finally {
      setIsLoading(false);
    }
  }

  function getColor(avgRevenue: number): string {
    if (avgRevenue >= 1000) return '#22c55e'; // green
    if (avgRevenue >= 700) return '#eab308'; // yellow
    if (avgRevenue >= 400) return '#f97316'; // orange
    return '#ef4444'; // red
  }

  function getColorLabel(avgRevenue: number): string {
    if (avgRevenue >= 1000) return 'Excellent';
    if (avgRevenue >= 700) return 'Good';
    if (avgRevenue >= 400) return 'Fair';
    return 'Poor';
  }

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  async function handleToggleTracking() {
    if (!user) return;

    if (isTracking) {
      stopLocationTracking();
      setIsTracking(false);
    } else {
      try {
        await startLocationTracking(user.id, (location) => {
          setCurrentPosition([location.latitude, location.longitude]);
        });
        setIsTracking(true);
      } catch (error) {
        console.error('Failed to start tracking:', error);
      }
    }
  }

  const defaultCenter: [number, number] = [36.1699, -115.1398]; // Las Vegas
  const mapCenter = locations.length > 0
    ? [locations[0].latitude, locations[0].longitude] as [number, number]
    : currentPosition || defaultCenter;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Location Heat Map</h2>
            <p className="text-sm text-gray-600">Visual analysis of your best-performing locations</p>
          </div>

          <button
            onClick={handleToggleTracking}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
              isTracking
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            <Navigation className="w-4 h-4" />
            {isTracking ? 'Stop Tracking' : 'Start Tracking'}
          </button>
        </div>

        {/* Stats */}
        {locations.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-gray-600">Total Locations</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">{locations.length}</div>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-gray-600">Best Location</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">
                ${Math.round(locations[0].avg_daily_revenue).toLocaleString()}
              </div>
              <div className="text-xs text-gray-600">/day average</div>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-gray-600">Total Revenue</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">
                ${locations.reduce((sum, loc) => sum + loc.total_revenue, 0).toLocaleString()}
              </div>
            </div>

            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-medium text-gray-600">Days Worked</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {locations.reduce((sum, loc) => sum + loc.total_days_worked, 0)}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Map */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="h-[600px] relative">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading map...</p>
              </div>
            </div>
          ) : (
            <MapContainer
              center={mapCenter}
              zoom={12}
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {/* Location circles */}
              {locations.map((loc) => (
                <Circle
                  key={loc.id}
                  center={[loc.latitude, loc.longitude]}
                  radius={200}
                  pathOptions={{
                    color: getColor(loc.avg_daily_revenue),
                    fillColor: getColor(loc.avg_daily_revenue),
                    fillOpacity: 0.5,
                    weight: 2,
                  }}
                  eventHandlers={{
                    click: () => setSelectedLocation(loc),
                  }}
                >
                  <Popup>
                    <div className="p-2 min-w-[200px]">
                      <h3 className="font-bold text-gray-900 mb-2">
                        {loc.location_name || 'Unnamed Location'}
                      </h3>
                      {loc.address && (
                        <p className="text-xs text-gray-600 mb-2">{loc.address}</p>
                      )}
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Avg Revenue:</span>
                          <span className="font-semibold text-green-600">
                            ${Math.round(loc.avg_daily_revenue).toLocaleString()}/day
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Days Worked:</span>
                          <span className="font-semibold">{loc.total_days_worked}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Revenue:</span>
                          <span className="font-semibold">${loc.total_revenue.toLocaleString()}</span>
                        </div>
                        {loc.best_day_of_week !== null && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Best Day:</span>
                            <span className="font-semibold">{dayNames[loc.best_day_of_week]}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-gray-600">Last Worked:</span>
                          <span className="font-semibold">
                            {new Date(loc.last_worked_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <span className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                            loc.avg_daily_revenue >= 1000 ? 'bg-green-100 text-green-800' :
                            loc.avg_daily_revenue >= 700 ? 'bg-yellow-100 text-yellow-800' :
                            loc.avg_daily_revenue >= 400 ? 'bg-orange-100 text-orange-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {getColorLabel(loc.avg_daily_revenue)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Circle>
              ))}

              {/* Current position marker */}
              {currentPosition && (
                <Marker position={currentPosition}>
                  <Popup>
                    <div className="p-2">
                      <h3 className="font-bold text-blue-600">Your Current Location</h3>
                      <p className="text-xs text-gray-600">Tracking active</p>
                    </div>
                  </Popup>
                </Marker>
              )}
            </MapContainer>
          )}

          {/* Legend */}
          <div className="absolute bottom-4 right-4 bg-white p-4 rounded-lg shadow-lg z-[1000]">
            <h4 className="font-bold text-sm mb-2 text-gray-900">Revenue per Day</h4>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-[#22c55e]"></div>
                <span className="text-gray-700">$1000+ (Excellent)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-[#eab308]"></div>
                <span className="text-gray-700">$700-1000 (Good)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-[#f97316]"></div>
                <span className="text-gray-700">$400-700 (Fair)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-[#ef4444]"></div>
                <span className="text-gray-700">&lt;$400 (Poor)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Location List */}
      {locations.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Location Performance</h3>
          <div className="space-y-3">
            {locations.map((loc, index) => (
              <div
                key={loc.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer"
                onClick={() => setSelectedLocation(loc)}
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-sm">
                    {index + 1}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">
                      {loc.location_name || `Location ${index + 1}`}
                    </div>
                    {loc.address && (
                      <div className="text-xs text-gray-600">{loc.address}</div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Avg Revenue</div>
                    <div className="font-bold text-green-600">
                      ${Math.round(loc.avg_daily_revenue).toLocaleString()}/day
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Days</div>
                    <div className="font-bold text-gray-900">{loc.total_days_worked}</div>
                  </div>
                  <div>
                    <span className={`inline-block px-3 py-1 text-xs font-semibold rounded ${
                      loc.avg_daily_revenue >= 1000 ? 'bg-green-100 text-green-800' :
                      loc.avg_daily_revenue >= 700 ? 'bg-yellow-100 text-yellow-800' :
                      loc.avg_daily_revenue >= 400 ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {getColorLabel(loc.avg_daily_revenue)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {locations.length === 0 && !isLoading && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
          <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Location Data Yet</h3>
          <p className="text-gray-600 mb-4">
            Start tracking your location while working to see performance analytics.
          </p>
          <button
            onClick={handleToggleTracking}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Start Location Tracking
          </button>
        </div>
      )}
    </div>
  );
}
