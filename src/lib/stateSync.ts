import { supabase } from './supabase';
import { eventBus, APP_EVENTS } from './eventBus';

interface SyncState {
  userId: string;
  lastSync: number;
  deviceId: string;
  version: number;
}

interface StateChange {
  key: string;
  value: any;
  timestamp: number;
  deviceId: string;
  version: number;
}

class StateSyncManager {
  private deviceId: string;
  private syncInterval: number = 2000;
  private syncTimer: NodeJS.Timeout | null = null;
  private localState: Map<string, StateChange> = new Map();
  private lastSyncTimestamp: number = 0;

  constructor() {
    this.deviceId = this.getOrCreateDeviceId();
    this.loadLocalState();
  }

  private getOrCreateDeviceId(): string {
    let deviceId = localStorage.getItem('device_id');
    if (!deviceId) {
      deviceId = `device-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('device_id', deviceId);
    }
    return deviceId;
  }

  private loadLocalState(): void {
    try {
      const stored = localStorage.getItem('sync_state');
      if (stored) {
        const data = JSON.parse(stored);
        this.localState = new Map(Object.entries(data));
        this.lastSyncTimestamp = Math.max(
          ...Array.from(this.localState.values()).map(s => s.timestamp),
          0
        );
      }
    } catch (error) {
      console.error('Failed to load local state:', error);
    }
  }

  private saveLocalState(): void {
    try {
      const data = Object.fromEntries(this.localState);
      localStorage.setItem('sync_state', JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save local state:', error);
    }
  }

  async initialize(userId: string): Promise<void> {
    await this.pullFromServer(userId);
    this.startAutoSync(userId);
  }

  private startAutoSync(userId: string): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
    }

    this.syncTimer = setInterval(async () => {
      await this.sync(userId);
    }, this.syncInterval);
  }

  async sync(userId: string): Promise<void> {
    try {
      await this.pushToServer(userId);
      await this.pullFromServer(userId);
    } catch (error) {
      console.error('Sync failed:', error);
      eventBus.emit(APP_EVENTS.SYNC_FAILED, { error });
    }
  }

  private async pushToServer(userId: string): Promise<void> {
    const changesToPush = Array.from(this.localState.values()).filter(
      change => change.timestamp > this.lastSyncTimestamp
    );

    if (changesToPush.length === 0) {
      return;
    }

    const stateData = changesToPush.reduce((acc, change) => {
      acc[change.key] = change.value;
      return acc;
    }, {} as Record<string, any>);

    await supabase
      .from('user_profiles')
      .update({
        app_state: stateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);
  }

  private async pullFromServer(userId: string): Promise<void> {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('app_state, updated_at')
      .eq('id', userId)
      .single();

    if (error || !data?.app_state) {
      return;
    }

    const serverState = data.app_state as Record<string, any>;
    const serverTimestamp = new Date(data.updated_at).getTime();

    Object.entries(serverState).forEach(([key, value]) => {
      const localChange = this.localState.get(key);

      if (!localChange || serverTimestamp > localChange.timestamp) {
        this.localState.set(key, {
          key,
          value,
          timestamp: serverTimestamp,
          deviceId: 'server',
          version: (localChange?.version || 0) + 1
        });
      }
    });

    this.lastSyncTimestamp = Math.max(this.lastSyncTimestamp, serverTimestamp);
    this.saveLocalState();
  }

  set(key: string, value: any): void {
    const existing = this.localState.get(key);
    const timestamp = Date.now();

    this.localState.set(key, {
      key,
      value,
      timestamp,
      deviceId: this.deviceId,
      version: (existing?.version || 0) + 1
    });

    this.saveLocalState();
  }

  get<T = any>(key: string): T | undefined {
    return this.localState.get(key)?.value;
  }

  delete(key: string): void {
    this.localState.delete(key);
    this.saveLocalState();
  }

  getAll(): Record<string, any> {
    const result: Record<string, any> = {};
    this.localState.forEach((change, key) => {
      result[key] = change.value;
    });
    return result;
  }

  async forceSync(userId: string): Promise<void> {
    eventBus.emit(APP_EVENTS.SYNC_STARTED);
    await this.sync(userId);
    eventBus.emit(APP_EVENTS.SYNC_COMPLETED);
  }

  stop(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
  }

  clear(): void {
    this.localState.clear();
    this.saveLocalState();
  }
}

export const stateSyncManager = new StateSyncManager();
