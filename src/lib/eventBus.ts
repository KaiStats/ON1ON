type EventCallback<T = any> = (data: T) => void;

interface EventSubscription {
  unsubscribe: () => void;
}

class EventBus {
  private events: Map<string, Set<EventCallback>> = new Map();
  private eventHistory: Array<{ event: string; data: any; timestamp: number }> = [];
  private maxHistorySize = 50;

  on<T = any>(event: string, callback: EventCallback<T>): EventSubscription {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }

    this.events.get(event)!.add(callback);

    return {
      unsubscribe: () => this.off(event, callback)
    };
  }

  off<T = any>(event: string, callback: EventCallback<T>): void {
    const callbacks = this.events.get(event);
    if (callbacks) {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        this.events.delete(event);
      }
    }
  }

  emit<T = any>(event: string, data?: T): void {
    const callbacks = this.events.get(event);

    this.addToHistory(event, data);

    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event callback for "${event}":`, error);
        }
      });
    }
  }

  once<T = any>(event: string, callback: EventCallback<T>): EventSubscription {
    const wrapper: EventCallback<T> = (data) => {
      callback(data);
      this.off(event, wrapper);
    };

    return this.on(event, wrapper);
  }

  private addToHistory(event: string, data: any): void {
    this.eventHistory.push({
      event,
      data,
      timestamp: Date.now()
    });

    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift();
    }
  }

  getHistory(event?: string): Array<{ event: string; data: any; timestamp: number }> {
    if (event) {
      return this.eventHistory.filter(item => item.event === event);
    }
    return [...this.eventHistory];
  }

  clear(): void {
    this.events.clear();
    this.eventHistory = [];
  }

  getSubscriberCount(event: string): number {
    return this.events.get(event)?.size || 0;
  }
}

export const eventBus = new EventBus();

export const APP_EVENTS = {
  REPORT_CREATED: 'report:created',
  REPORT_UPDATED: 'report:updated',
  REPORT_DELETED: 'report:deleted',

  SCAN_COMPLETED: 'scan:completed',
  SCAN_STARTED: 'scan:started',
  SCAN_FAILED: 'scan:failed',

  USER_PROFILE_UPDATED: 'user:profile-updated',
  USER_SETTINGS_CHANGED: 'user:settings-changed',
  USER_SUBSCRIPTION_CHANGED: 'user:subscription-changed',

  NOTIFICATION_RECEIVED: 'notification:received',
  NOTIFICATION_READ: 'notification:read',
  NOTIFICATION_DISMISSED: 'notification:dismissed',

  ALERT_TRIGGERED: 'alert:triggered',
  ALERT_RESOLVED: 'alert:resolved',

  BOOKING_CREATED: 'booking:created',
  BOOKING_CONFIRMED: 'booking:confirmed',
  BOOKING_CANCELLED: 'booking:cancelled',

  SEARCH_INDEX_UPDATE: 'search:index-update',
  FILTER_CHANGED: 'filter:changed',

  SYNC_STARTED: 'sync:started',
  SYNC_COMPLETED: 'sync:completed',
  SYNC_FAILED: 'sync:failed',

  OFFLINE_MODE_ENABLED: 'offline:enabled',
  OFFLINE_MODE_DISABLED: 'offline:disabled',

  NAVIGATION_CHANGED: 'navigation:changed'
} as const;

export type AppEvent = typeof APP_EVENTS[keyof typeof APP_EVENTS];
