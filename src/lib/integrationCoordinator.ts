import { eventBus, APP_EVENTS } from './eventBus';
import { realtimeSync } from './realtimeSync';
import { offlineQueue } from './offlineQueue';
import { searchIndex } from './searchIndex';
import { deepLinking } from './deepLinking';
import { conflictResolver } from './conflictResolution';
import { supabase } from './supabase';

interface IntegrationState {
  isInitialized: boolean;
  userId: string | null;
  isOnline: boolean;
  syncStatus: 'idle' | 'syncing' | 'error';
  lastSyncTime: number | null;
  pendingChanges: number;
}

class IntegrationCoordinator {
  private state: IntegrationState = {
    isInitialized: false,
    userId: null,
    isOnline: navigator.onLine,
    syncStatus: 'idle',
    lastSyncTime: null,
    pendingChanges: 0
  };

  private syncInterval: NodeJS.Timeout | null = null;
  private readonly SYNC_INTERVAL = 5000;

  async initialize(userId: string): Promise<void> {
    if (this.state.isInitialized) {
      console.log('Integration coordinator already initialized');
      return;
    }

    this.state.userId = userId;
    this.state.isInitialized = true;

    this.setupEventListeners();

    await Promise.all([
      this.initializeRealtimeSync(userId),
      this.processOfflineQueue(),
      this.startPeriodicSync()
    ]);

    console.log('✓ Integration coordinator initialized');
  }

  private setupEventListeners(): void {
    eventBus.on(APP_EVENTS.REPORT_CREATED, (data) => {
      this.handleDataChange('report_created', data);
    });

    eventBus.on(APP_EVENTS.REPORT_UPDATED, (data) => {
      this.handleDataChange('report_updated', data);
    });

    eventBus.on(APP_EVENTS.ALERT_TRIGGERED, (data) => {
      this.handleDataChange('alert_triggered', data);
    });

    eventBus.on(APP_EVENTS.BOOKING_CREATED, (data) => {
      this.handleDataChange('booking_created', data);
    });

    eventBus.on(APP_EVENTS.USER_SETTINGS_CHANGED, (data) => {
      this.propagateSettingsChange(data);
    });

    eventBus.on(APP_EVENTS.FILTER_CHANGED, (data) => {
      this.propagateFilterChange(data);
    });

    eventBus.on(APP_EVENTS.OFFLINE_MODE_ENABLED, () => {
      this.state.isOnline = false;
      this.handleOfflineMode();
    });

    eventBus.on(APP_EVENTS.OFFLINE_MODE_DISABLED, () => {
      this.state.isOnline = true;
      this.handleOnlineMode();
    });

    eventBus.on(APP_EVENTS.SYNC_STARTED, () => {
      this.state.syncStatus = 'syncing';
    });

    eventBus.on(APP_EVENTS.SYNC_COMPLETED, (data) => {
      this.state.syncStatus = 'idle';
      this.state.lastSyncTime = Date.now();
      this.state.pendingChanges = data?.remaining || 0;
    });

    eventBus.on(APP_EVENTS.SYNC_FAILED, () => {
      this.state.syncStatus = 'error';
    });
  }

  private async initializeRealtimeSync(userId: string): Promise<void> {
    try {
      await realtimeSync.initialize(userId);
      console.log('✓ Real-time sync initialized');
    } catch (error) {
      console.error('Failed to initialize real-time sync:', error);
    }
  }

  private async processOfflineQueue(): Promise<void> {
    if (!this.state.isOnline) {
      return;
    }

    try {
      await offlineQueue.processQueue();
      console.log('✓ Offline queue processed');
    } catch (error) {
      console.error('Failed to process offline queue:', error);
    }
  }

  private startPeriodicSync(): void {
    this.syncInterval = setInterval(async () => {
      if (this.state.isOnline && this.state.syncStatus === 'idle') {
        await this.syncData();
      }
    }, this.SYNC_INTERVAL);
  }

  private async syncData(): Promise<void> {
    const queueSize = offlineQueue.getQueueSize();
    
    if (queueSize > 0) {
      this.state.pendingChanges = queueSize;
      await this.processOfflineQueue();
    }
  }

  private handleDataChange(type: string, data: any): void {
    eventBus.emit(APP_EVENTS.SEARCH_INDEX_UPDATE, {
      action: 'add',
      table: this.getTableFromType(type),
      data
    });

    if (this.shouldNotify(type, data)) {
      eventBus.emit(APP_EVENTS.NOTIFICATION_RECEIVED, {
        type,
        data,
        timestamp: Date.now()
      });
    }
  }

  private propagateSettingsChange(settings: any): void {
    localStorage.setItem('user_settings', JSON.stringify(settings));
    
    eventBus.emit('settings:applied', settings);
  }

  private propagateFilterChange(filters: any): void {
    sessionStorage.setItem('active_filters', JSON.stringify(filters));
    
    eventBus.emit('filters:applied', filters);
  }

  private handleOfflineMode(): void {
    console.warn('⚠ Offline mode enabled - changes will be queued');
  }

  private async handleOnlineMode(): Promise<void> {
    console.log('✓ Online mode enabled - syncing queued changes');
    await this.processOfflineQueue();
  }

  private shouldNotify(type: string, data: any): boolean {
    const notifiableTypes = [
      'alert_triggered',
      'booking_confirmed',
      'report_completed'
    ];

    return notifiableTypes.some(t => type.includes(t));
  }

  private getTableFromType(type: string): string {
    const typeMap: Record<string, string> = {
      report_created: 'revenue_scans',
      report_updated: 'revenue_scans',
      alert_triggered: 'ai_revenue_alerts',
      booking_created: 'demo_bookings'
    };

    return typeMap[type] || 'unknown';
  }

  async resolveConflict<T extends Record<string, any>>(
    localData: T,
    remoteData: T,
    localTimestamp: number,
    remoteTimestamp: number
  ): Promise<T> {
    const resolved = conflictResolver.resolveAll(
      localData,
      remoteData,
      localTimestamp,
      remoteTimestamp,
      'latest'
    );

    console.log('✓ Conflict resolved automatically');
    
    return resolved;
  }

  async createShareableLink(type: string, id: string): Promise<string> {
    switch (type) {
      case 'report':
        const token = await this.generateShareToken(id);
        return deepLinking.createShareableReportLink(id, token);
      
      case 'booking':
        return deepLinking.createBookingLink(id);
      
      case 'alert':
        return deepLinking.createAlertLink(id);
      
      default:
        throw new Error(`Unknown link type: ${type}`);
    }
  }

  private async generateShareToken(resourceId: string): Promise<string> {
    const { data, error } = await supabase
      .from('share_tokens')
      .insert({
        resource_id: resourceId,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      })
      .select('token')
      .single();

    if (error) {
      console.error('Failed to generate share token:', error);
      return '';
    }

    return data?.token || '';
  }

  getState(): IntegrationState {
    return { ...this.state };
  }

  async shutdown(): Promise<void> {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }

    await realtimeSync.disconnect();
    
    this.state.isInitialized = false;
    console.log('✓ Integration coordinator shut down');
  }

  async testIntegration(): Promise<{
    success: boolean;
    results: Record<string, boolean>;
    errors: string[];
  }> {
    const results: Record<string, boolean> = {};
    const errors: string[] = [];

    try {
      results.eventBus = eventBus.getSubscriberCount(APP_EVENTS.REPORT_CREATED) >= 0;
    } catch (error) {
      results.eventBus = false;
      errors.push(`Event bus: ${error}`);
    }

    try {
      results.realtimeSync = realtimeSync.isActive();
    } catch (error) {
      results.realtimeSync = false;
      errors.push(`Real-time sync: ${error}`);
    }

    try {
      results.offlineQueue = offlineQueue.getQueueSize() >= 0;
    } catch (error) {
      results.offlineQueue = false;
      errors.push(`Offline queue: ${error}`);
    }

    try {
      results.searchIndex = searchIndex.getSize() >= 0;
    } catch (error) {
      results.searchIndex = false;
      errors.push(`Search index: ${error}`);
    }

    try {
      const testLink = deepLinking.generateLink({ path: '/test' });
      results.deepLinking = testLink.includes('/test');
    } catch (error) {
      results.deepLinking = false;
      errors.push(`Deep linking: ${error}`);
    }

    const allPassed = Object.values(results).every(r => r === true);

    return {
      success: allPassed,
      results,
      errors
    };
  }
}

export const integrationCoordinator = new IntegrationCoordinator();
