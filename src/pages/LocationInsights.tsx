import { LocationHeatMap } from '@/components/LocationHeatMap';

export default function LocationInsights() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Location Insights</h1>
          <p className="text-gray-600">Discover your most profitable locations with data-driven insights</p>
        </div>

        {/* Heat Map */}
        <LocationHeatMap />
      </div>
    </div>
  );
}
