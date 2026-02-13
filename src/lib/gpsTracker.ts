import { supabase } from './supabase';

let watchId: number | null = null;
let isTracking = false;

export interface LocationPoint {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: string;
}

export function isLocationTrackingActive(): boolean {
  return isTracking;
}

export async function startLocationTracking(userId: string, onUpdate?: (location: LocationPoint) => void): Promise<void> {
  if (!navigator.geolocation) {
    throw new Error('Geolocation is not supported by this browser');
  }

  if (isTracking) {
    console.log('Location tracking is already active');
    return;
  }

  isTracking = true;

  watchId = navigator.geolocation.watchPosition(
    async (position) => {
      const location: LocationPoint = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: new Date().toISOString(),
      };

      // Save to database
      try {
        await (supabase.from('location_history' as any) as any).insert({
          user_id: userId,
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          timestamp: location.timestamp,
          is_working: true,
        });

        // Call optional callback
        if (onUpdate) {
          onUpdate(location);
        }
      } catch (error) {
        console.error('Failed to save location:', error);
      }
    },
    (error) => {
      console.error('GPS error:', error);
      isTracking = false;
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 30000, // Cache position for 30 seconds
    }
  );
}

export function stopLocationTracking(): void {
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
    isTracking = false;
  }
}

export async function saveLocationWithRevenue(
  userId: string,
  latitude: number,
  longitude: number,
  dailyRevenue: number,
  notes?: string
): Promise<void> {
  await supabase.from('location_history' as any).insert({
    user_id: userId,
    latitude,
    longitude,
    timestamp: new Date().toISOString(),
    daily_revenue: dailyRevenue,
    is_working: true,
    notes,
  });

  // Trigger location performance aggregation
  await supabase.rpc('aggregate_location_performance', {
    p_user_id: userId,
    p_latitude: latitude,
    p_longitude: longitude,
    p_radius_meters: 100,
  });
}

export async function getCurrentLocation(): Promise<LocationPoint> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date().toISOString(),
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );
  });
}

export async function getLocationHistory(
  userId: string,
  startDate: string,
  endDate: string
): Promise<LocationPoint[]> {
  const { data, error } = await supabase
    .from('location_history' as any)
    .select('latitude, longitude, accuracy, timestamp')
    .eq('user_id', userId)
    .gte('timestamp', startDate)
    .lte('timestamp', endDate)
    .order('timestamp', { ascending: false });

  if (error) throw error;

  return data || [];
}

export async function getLocationPerformance(userId: string) {
  const { data, error } = await supabase
    .from('location_performance' as any)
    .select('*')
    .eq('user_id', userId)
    .order('avg_daily_revenue', { ascending: false });

  if (error) throw error;

  return data || [];
}

export function requestLocationPermission(): Promise<PermissionStatus> {
  return navigator.permissions.query({ name: 'geolocation' as PermissionName });
}
