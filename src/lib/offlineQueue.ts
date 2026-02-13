import { supabase } from './supabase';
import { eventBus, APP_EVENTS } from './eventBus';

interface QueuedAction {
  id: string;
  type: string;
  table: string;
  action: 'insert' | 'update' | 'delete';
  data: any;
  timestamp: number;
  retryCount: number;
  status: 'pending' | 'processing' | 'failed' | 'completed';
}

class OfflineQueue {
  private queue: QueuedAction[] = [];
  private isProcessing = false;
  private isOnline = navigator.onLine;
  private maxRetries = 3;
  private storageKey = 'offline_queue';

  constructor() {
    this.loadQueue();
    this.setupNetworkListeners();
  }

  private setupNetworkListeners(): void {
    window.addEventListener('online', () => {
      this.isOnline = true;
      eventBus.emit(APP_EVENTS.OFFLINE_MODE_DISABLED);
      this.processQueue();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      eventBus.emit(APP_EVENTS.OFFLINE_MODE_ENABLED);
    });
  }

  private loadQueue(): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        this.queue = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load offline queue:', error);
      this.queue = [];
    }
  }

  private saveQueue(): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.queue));
    } catch (error) {
      console.error('Failed to save offline queue:', error);
    }
  }

  async add(
    type: string,
    table: string,
    action: 'insert' | 'update' | 'delete',
    data: any
  ): Promise<void> {
    const queuedAction: QueuedAction = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      table,
      action,
      data,
      timestamp: Date.now(),
      retryCount: 0,
      status: 'pending'
    };

    this.queue.push(queuedAction);
    this.saveQueue();

    if (this.isOnline) {
      await this.processQueue();
    }
  }

  async processQueue(): Promise<void> {
    if (this.isProcessing || !this.isOnline || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;
    eventBus.emit(APP_EVENTS.SYNC_STARTED, { queueSize: this.queue.length });

    const pendingActions = this.queue.filter(
      action => action.status === 'pending' || action.status === 'failed'
    );

    for (const action of pendingActions) {
      await this.processAction(action);
    }

    this.queue = this.queue.filter(action => action.status !== 'completed');
    this.saveQueue();

    this.isProcessing = false;
    eventBus.emit(APP_EVENTS.SYNC_COMPLETED, {
      processed: pendingActions.length,
      remaining: this.queue.length
    });
  }

  private async processAction(action: QueuedAction): Promise<void> {
    action.status = 'processing';
    this.saveQueue();

    try {
      let result;

      switch (action.action) {
        case 'insert':
          result = await supabase.from(action.table).insert(action.data).select().single();
          break;

        case 'update':
          result = await supabase
            .from(action.table)
            .update(action.data)
            .eq('id', action.data.id)
            .select()
            .single();
          break;

        case 'delete':
          result = await supabase.from(action.table).delete().eq('id', action.data.id);
          break;
      }

      if (result?.error) {
        throw result.error;
      }

      action.status = 'completed';
      console.log(`✓ Synced ${action.type} (${action.action})`);

      eventBus.emit(`${action.type}:synced`, {
        action: action.action,
        data: result?.data
      });
    } catch (error) {
      action.retryCount++;

      if (action.retryCount >= this.maxRetries) {
        action.status = 'failed';
        console.error(`✗ Failed to sync ${action.type} after ${this.maxRetries} attempts:`, error);

        eventBus.emit(APP_EVENTS.SYNC_FAILED, {
          action: action.type,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      } else {
        action.status = 'failed';
        console.warn(`⚠ Retry ${action.retryCount}/${this.maxRetries} for ${action.type}`);
      }
    }

    this.saveQueue();
  }

  getQueueSize(): number {
    return this.queue.filter(a => a.status !== 'completed').length;
  }

  getPendingActions(): QueuedAction[] {
    return this.queue.filter(a => a.status === 'pending' || a.status === 'failed');
  }

  clear(): void {
    this.queue = [];
    this.saveQueue();
  }

  isOffline(): boolean {
    return !this.isOnline;
  }
}

export const offlineQueue = new OfflineQueue();
