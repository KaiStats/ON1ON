export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  cost?: number;
  margin?: number;
  popularity?: number;
}

export interface OperatingHours {
  day: string;
  open: string;
  close: string;
  is_operating: boolean;
}

export interface ItemSale {
  item_id: string;
  quantity: number;
  date: string;
  revenue: number;
  item_name?: string;
}

export interface WeatherData {
  date: string;
  temperature: number;
  condition: string;
  precipitation?: number;
}

export interface EventData {
  id: string;
  name: string;
  date: string;
  location: string;
  attendance?: number;
  distance_from_venue?: number;
}

export interface Finding {
  id: string;
  type: 'pricing' | 'location' | 'event' | 'violation' | 'weather' | 'menu' | 'hours';
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact_estimate: number;
  confidence: number;
}

export interface Recommendation {
  id: string;
  finding_id: string;
  action: string;
  priority: number;
  expected_impact: number;
  implementation_time: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface ViolationPrediction {
  violation_type: string;
  risk_score: number;
  description: string;
  prevention_steps: string[];
  deadline?: string;
}

export interface MarketIntelligence {
  location_score: number;
  competitor_density: number;
  foot_traffic_estimate: number;
  nearby_events: EventData[];
  weather_trends: WeatherData[];
}
