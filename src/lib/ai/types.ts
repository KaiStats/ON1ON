export interface Violation {
  label: string;
  description: string;
  location: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  corrective_action: string;
}

export interface HealthScore {
  total_points: number;
  letter_grade: 'A' | 'B' | 'C' | 'D' | 'F';
  deductions: Array<{
    severity: string;
    points: number;
    count: number;
  }>;
}

export interface TrainingDataEntry {
  image_context: string;
  violation_label: string;
  violation_description: string;
  severity: string;
  ideal_fix: string;
}

export interface InspectionReport {
  summary: string;
  violations: Violation[];
  score: HealthScore;
  checklist: string[];
  training_data: TrainingDataEntry[];
  narrative_report: string;
  timestamp: string;
}

export interface VisionAnalysis {
  itemsDetected: Array<{
    name: string;
    category: string;
    estimatedValue: number;
    confidence: number;
  }>;
  overallConfidence: number;
  metadata: {
    photoQuality: string;
    itemsCount: number;
    analysisTimestamp: string;
  };
  inspectionReport?: InspectionReport;
}

export interface SearchSource {
  title: string;
  url: string;
  snippet: string;
  verifiedDate: string;
}

export interface MarketData {
  averageRates: {
    foodTrucks: number;
    eventVendors: number;
    cateringServices: number;
  };
  marketTrends: string[];
  competitorPricing: {
    low: number;
    median: number;
    high: number;
  };
  complianceRequirements?: string;
  sources: SearchSource[];
  sourceQuality: number;
  lastUpdated: string;
}

export interface FinancialModel {
  currentRevenue: number;
  potentialRevenue: number;
  revenueLeak: number;
  leakPercentage: number;
  opportunities: Array<{
    category: string;
    currentValue: number;
    potentialValue: number;
    gap: number;
    recommendation: string;
  }>;
  dataQuality: number;
}

export interface AIReport {
  executiveSummary: string;
  detailedAnalysis: {
    inventory: string;
    marketPosition: string;
    opportunities: string;
  };
  actionItems: string[];
  projections: {
    threeMonth: number;
    sixMonth: number;
    oneYear: number;
  };
}

export interface EnsembleResult {
  report: AIReport;
  confidence: number;
  methodology: {
    visionModel: string;
    marketIntel: string;
    financial: string;
    narrative: string;
  };
  rawData: {
    visionAnalysis: VisionAnalysis;
    marketData: MarketData;
    financialModel: FinancialModel;
  };
  timestamp: string;
}

export interface UserData {
  businessType: string;
  location: string;
  currentRevenue?: number;
}
