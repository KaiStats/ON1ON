// OpenAI client removed - all AI operations now handled server-side via Edge Functions
// This prevents API key exposure in the browser

export interface PhotoAnalysisInput {
  menuPhotoUrl: string;
  interiorPhotoUrl: string;
  exteriorPhotoUrl: string;
  businessContext?: {
    name?: string;
    location?: string;
    businessType?: string;
  };
}

export interface MenuItem {
  name: string;
  price: number;
  category: string;
  description?: string;
}

export interface RevenueOpportunity {
  issue: string;
  currentState: string;
  recommendation: string;
  estimatedAnnualImpact: number;
  priority: 'high' | 'medium' | 'low';
  implementationDifficulty: 'easy' | 'medium' | 'hard';
  category: 'pricing' | 'menu' | 'operations' | 'marketing' | 'efficiency';
}

export interface PhotoAnalysisResult {
  menuItems: MenuItem[];
  observations: {
    interior: string[];
    exterior: string[];
    menu: string[];
  };
  revenueOpportunities: RevenueOpportunity[];
  efficiencyScore: number;
  summary: string;
  confidence: number;
}

export async function analyzePhotos(
  input: PhotoAnalysisInput
): Promise<PhotoAnalysisResult> {
  throw new Error('Direct OpenAI calls are disabled. Use the ai-revenue-analysis Edge Function instead.');
}

export async function generateExecutiveReport(
  analysisData: PhotoAnalysisResult,
  additionalContext?: string
): Promise<string> {
  throw new Error('Direct OpenAI calls are disabled. Use the ai-revenue-analysis Edge Function instead.');
}
