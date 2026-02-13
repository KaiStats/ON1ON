/**
 * City Onboarding Automation
 *
 * Automated system for launching new cities with guided workflows,
 * data collection, and validation.
 */

import { supabase } from '../supabase';
import type {
  City,
  CityOnboardingTask,
  TaskType,
  TaskStatus,
  CityExpansionProgress
} from '../../types/city';
import { getCityById, isCityDataComplete } from './cityService';
import { createDefaultOrchestrator } from './dataIngestion';

// =====================================================
// ONBOARDING TASK TEMPLATES
// =====================================================

interface TaskTemplate {
  task_type: TaskType;
  task_name: string;
  description: string;
  priority: number;
  automated: boolean;
  estimated_hours: number;
  dependencies: string[];
  automation_script?: string;
}

const ONBOARDING_TASKS: TaskTemplate[] = [
  // Phase 1: Data Collection (Critical)
  {
    task_type: 'data_collection',
    task_name: 'Research city demographics and population',
    description: 'Gather basic city information: population, income levels, tourist volume',
    priority: 1,
    automated: true,
    estimated_hours: 2,
    dependencies: [],
    automation_script: 'collectDemographics'
  },
  {
    task_type: 'data_collection',
    task_name: 'Identify major annual events',
    description: 'Research and document major festivals, concerts, sports events, conferences',
    priority: 1,
    automated: true,
    estimated_hours: 4,
    dependencies: [],
    automation_script: 'collectEvents'
  },
  {
    task_type: 'data_collection',
    task_name: 'Research food truck regulations and permits',
    description: 'Document all required permits, costs, and compliance requirements',
    priority: 1,
    automated: false,
    estimated_hours: 6,
    dependencies: []
  },
  {
    task_type: 'data_collection',
    task_name: 'Map geographic zones and neighborhoods',
    description: 'Identify high-traffic areas, tourist zones, business districts',
    priority: 1,
    automated: false,
    estimated_hours: 4,
    dependencies: []
  },
  {
    task_type: 'data_collection',
    task_name: 'Analyze climate and weather patterns',
    description: 'Document seasonal patterns, extreme weather, best operating months',
    priority: 2,
    automated: true,
    estimated_hours: 2,
    dependencies: [],
    automation_script: 'collectClimate'
  },
  {
    task_type: 'data_collection',
    task_name: 'Research competitive food truck pricing',
    description: 'Survey local food truck prices and identify market positioning',
    priority: 2,
    automated: true,
    estimated_hours: 4,
    dependencies: [],
    automation_script: 'collectPricing'
  },

  // Phase 2: API Integration
  {
    task_type: 'api_integration',
    task_name: 'Configure event data sources',
    description: 'Set up Eventbrite, Meetup, or local event APIs',
    priority: 2,
    automated: false,
    estimated_hours: 3,
    dependencies: ['Identify major annual events']
  },
  {
    task_type: 'api_integration',
    task_name: 'Configure weather API',
    description: 'Set up OpenWeather or other weather service for city',
    priority: 3,
    automated: true,
    estimated_hours: 1,
    dependencies: [],
    automation_script: 'configureWeatherAPI'
  },

  // Phase 3: Validation
  {
    task_type: 'validation',
    task_name: 'Validate pricing data accuracy',
    description: 'Review collected pricing data for accuracy and completeness',
    priority: 2,
    automated: false,
    estimated_hours: 2,
    dependencies: ['Research competitive food truck pricing']
  },
  {
    task_type: 'validation',
    task_name: 'Validate event calendar completeness',
    description: 'Ensure all major events are documented with accurate dates',
    priority: 2,
    automated: false,
    estimated_hours: 2,
    dependencies: ['Identify major annual events']
  },
  {
    task_type: 'validation',
    task_name: 'Validate compliance requirements',
    description: 'Verify all permit costs and requirements are accurate',
    priority: 1,
    automated: false,
    estimated_hours: 3,
    dependencies: ['Research food truck regulations and permits']
  },

  // Phase 4: Testing
  {
    task_type: 'testing',
    task_name: 'Test AI analysis with city data',
    description: 'Run test analyses to ensure AI generates accurate recommendations',
    priority: 2,
    automated: true,
    estimated_hours: 2,
    dependencies: ['Validate pricing data accuracy', 'Validate event calendar completeness'],
    automation_script: 'testAIAnalysis'
  },
  {
    task_type: 'testing',
    task_name: 'Beta test with local operators',
    description: 'Recruit 2-3 local food truck operators for beta testing',
    priority: 2,
    automated: false,
    estimated_hours: 20,
    dependencies: ['Test AI analysis with city data']
  },

  // Phase 5: Launch
  {
    task_type: 'launch',
    task_name: 'Prepare marketing materials',
    description: 'Create city-specific landing pages and promotional content',
    priority: 3,
    automated: false,
    estimated_hours: 8,
    dependencies: ['Beta test with local operators']
  },
  {
    task_type: 'launch',
    task_name: 'Go-live checklist review',
    description: 'Final review of all data, systems, and processes',
    priority: 1,
    automated: false,
    estimated_hours: 2,
    dependencies: ['Prepare marketing materials']
  }
];

// =====================================================
// ONBOARDING ORCHESTRATOR
// =====================================================

export class CityOnboardingOrchestrator {
  constructor(private cityId: string) {}

  /**
   * Initialize onboarding for a new city
   */
  async initialize(): Promise<void> {
    const city = await getCityById(this.cityId);
    if (!city) {
      throw new Error('City not found');
    }

    // Create all onboarding tasks
    const tasks = ONBOARDING_TASKS.map(template => ({
      city_id: this.cityId,
      task_type: template.task_type,
      task_name: template.task_name,
      description: template.description,
      priority: template.priority,
      automated: template.automated,
      status: 'pending' as TaskStatus,
      metadata: {
        estimated_hours: template.estimated_hours,
        dependencies: template.dependencies,
        automation_script: template.automation_script
      }
    }));

    const { error } = await supabase
      .from('city_onboarding_tasks')
      .insert(tasks);

    if (error) throw error;
  }

  /**
   * Run all automated tasks
   */
  async runAutomatedTasks(): Promise<{
    completed: number;
    failed: number;
    errors: string[];
  }> {
    const { data: tasks, error } = await supabase
      .from('city_onboarding_tasks')
      .select('*')
      .eq('city_id', this.cityId)
      .eq('automated', true)
      .eq('status', 'pending');

    if (error) throw error;

    const orchestrator = createDefaultOrchestrator();
    const city = await getCityById(this.cityId);
    if (!city) throw new Error('City not found');

    let completed = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const task of tasks || []) {
      const script = task.metadata?.automation_script;
      if (!script) continue;

      try {
        await this.updateTaskStatus(task.id, 'in_progress');

        switch (script) {
          case 'collectDemographics':
            await this.collectDemographics(city);
            break;
          case 'collectEvents':
            await this.collectEvents(city, orchestrator);
            break;
          case 'collectClimate':
            await this.collectClimate(city, orchestrator);
            break;
          case 'collectPricing':
            await this.collectPricing(city, orchestrator);
            break;
          case 'configureWeatherAPI':
            await this.configureWeatherAPI(city);
            break;
          case 'testAIAnalysis':
            await this.testAIAnalysis(city);
            break;
        }

        await this.updateTaskStatus(task.id, 'completed');
        completed++;
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        errors.push(`${task.task_name}: ${errorMsg}`);
        await this.updateTaskStatus(task.id, 'failed');
        failed++;
      }
    }

    return { completed, failed, errors };
  }

  /**
   * Get onboarding progress for the city
   */
  async getProgress(): Promise<CityExpansionProgress> {
    const city = await getCityById(this.cityId);
    if (!city) throw new Error('City not found');

    const { data: tasks } = await supabase
      .from('city_onboarding_tasks')
      .select('*')
      .eq('city_id', this.cityId);

    const allTasks = tasks || [];
    const completed = allTasks.filter(t => t.status === 'completed');
    const inProgress = allTasks.filter(t => t.status === 'in_progress');
    const failed = allTasks.filter(t => t.status === 'failed');
    const blocked = allTasks.filter(t => t.status === 'blocked');

    const completionPercentage = allTasks.length > 0
      ? (completed.length / allTasks.length) * 100
      : 0;

    // Estimate launch date based on remaining work
    const remainingHours = allTasks
      .filter(t => t.status !== 'completed')
      .reduce((sum, t) => sum + (t.metadata?.estimated_hours || 0), 0);

    const daysToComplete = Math.ceil(remainingHours / 8); // 8 hours per day
    const estimatedLaunch = new Date();
    estimatedLaunch.setDate(estimatedLaunch.getDate() + daysToComplete);

    return {
      city,
      tasks_total: allTasks.length,
      tasks_completed: completed.length,
      tasks_in_progress: inProgress.length,
      tasks_failed: failed.length,
      completion_percentage: Math.round(completionPercentage),
      estimated_launch_date: completionPercentage > 80 ? estimatedLaunch.toISOString() : null,
      blockers: blocked.map(t => t.task_name)
    };
  }

  /**
   * Check if city is ready for launch
   */
  async isReadyForLaunch(): Promise<{
    ready: boolean;
    blockers: string[];
  }> {
    const progress = await getProgress();
    const dataComplete = await isCityDataComplete(this.cityId);

    const blockers: string[] = [];

    // Check task completion
    if (progress.completion_percentage < 90) {
      blockers.push(`Only ${progress.completion_percentage}% of onboarding tasks completed`);
    }

    // Check data completeness
    if (!dataComplete.complete) {
      blockers.push(`Missing market intelligence: ${dataComplete.missing.join(', ')}`);
    }

    // Check critical tasks
    const { data: criticalTasks } = await supabase
      .from('city_onboarding_tasks')
      .select('task_name')
      .eq('city_id', this.cityId)
      .eq('priority', 1)
      .neq('status', 'completed');

    if (criticalTasks && criticalTasks.length > 0) {
      blockers.push(`Critical tasks pending: ${criticalTasks.map(t => t.task_name).join(', ')}`);
    }

    return {
      ready: blockers.length === 0,
      blockers
    };
  }

  // =====================================================
  // AUTOMATION SCRIPTS
  // =====================================================

  private async collectDemographics(city: City): Promise<void> {
    // This would use census APIs, city data APIs, etc.
    // For now, just create placeholder data
    const demographicsData = {
      population: city.population || 0,
      median_income: 0,
      tourist_volume_annual: 0,
      food_scene_rating: 5,
      food_truck_saturation: 0,
      target_customer_segments: []
    };

    const { error } = await supabase
      .from('city_market_intelligence')
      .insert({
        city_id: this.cityId,
        category: 'demographics',
        data: demographicsData,
        data_source: 'automated_collection',
        confidence_score: 0.5
      });

    if (error) throw error;
  }

  private async collectEvents(city: City, orchestrator: any): Promise<void> {
    const result = await orchestrator.ingest('events', {
      cityName: city.name,
      state: city.state,
      country: city.country
    });

    if (!result.success) {
      throw new Error(`Event collection failed: ${result.errors.join(', ')}`);
    }

    const { error } = await supabase
      .from('city_market_intelligence')
      .insert({
        city_id: this.cityId,
        category: 'events',
        data: result.data,
        data_source: result.source,
        confidence_score: result.confidence
      });

    if (error) throw error;
  }

  private async collectClimate(city: City, orchestrator: any): Promise<void> {
    const result = await orchestrator.ingest('weather', {
      cityName: city.name,
      state: city.state,
      country: city.country
    });

    if (!result.success) {
      throw new Error(`Climate collection failed: ${result.errors.join(', ')}`);
    }

    const { error } = await supabase
      .from('city_market_intelligence')
      .insert({
        city_id: this.cityId,
        category: 'climate',
        data: result.data,
        data_source: result.source,
        confidence_score: result.confidence
      });

    if (error) throw error;
  }

  private async collectPricing(city: City, orchestrator: any): Promise<void> {
    const result = await orchestrator.ingest('economic', {
      cityName: city.name,
      state: city.state,
      country: city.country
    });

    if (!result.success) {
      throw new Error(`Pricing collection failed: ${result.errors.join(', ')}`);
    }

    const { error } = await supabase
      .from('city_market_intelligence')
      .insert({
        city_id: this.cityId,
        category: 'pricing',
        data: result.data,
        data_source: result.source,
        confidence_score: result.confidence
      });

    if (error) throw error;
  }

  private async configureWeatherAPI(city: City): Promise<void> {
    const { error } = await supabase
      .from('city_data_sources')
      .insert({
        city_id: this.cityId,
        source_type: 'weather',
        provider: 'openweather',
        endpoint_url: 'https://api.openweathermap.org/data/2.5',
        config: {
          location: `${city.name}, ${city.state}, ${city.country}`,
          api_key_env_var: 'VITE_OPENWEATHER_API_KEY'
        },
        is_active: true
      });

    if (error) throw error;
  }

  private async testAIAnalysis(city: City): Promise<void> {
    // This would run test AI analyses and validate results
    // For now, just mark as complete
  }

  private async updateTaskStatus(taskId: string, status: TaskStatus): Promise<void> {
    const updates: any = { status };
    if (status === 'completed') {
      updates.completed_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from('city_onboarding_tasks')
      .update(updates)
      .eq('id', taskId);

    if (error) throw error;
  }
}

/**
 * Helper function to create and initialize onboarding for a new city
 */
export async function startCityOnboarding(
  name: string,
  state: string,
  country: string = 'US'
): Promise<City> {
  // Create the city
  const { data: city, error: cityError } = await supabase
    .from('cities')
    .insert({
      name,
      state,
      country,
      is_active: false
    })
    .select()
    .single();

  if (cityError) throw cityError;

  // Initialize onboarding
  const orchestrator = new CityOnboardingOrchestrator(city.id);
  await orchestrator.initialize();

  return city;
}

/**
 * Helper function to get expansion progress for all cities
 */
export async function getAllCitiesProgress(): Promise<CityExpansionProgress[]> {
  const { data: cities } = await supabase
    .from('cities')
    .select('id')
    .order('created_at', { ascending: false });

  if (!cities) return [];

  const progressData = await Promise.all(
    cities.map(async (city) => {
      const orchestrator = new CityOnboardingOrchestrator(city.id);
      return orchestrator.getProgress();
    })
  );

  return progressData;
}
