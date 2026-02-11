import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { eventBus, APP_EVENTS } from '../lib/eventBus';
import { realtimeSync } from '../lib/realtimeSync';
import { offlineQueue } from '../lib/offlineQueue';
import { stateSyncManager } from '../lib/stateSync';
import { notificationService } from '../lib/notifications';
import { searchIndex } from '../lib/searchIndex';

interface EcosystemState {
  isInitialized: boolean;
  isOnline: boolean;
  isSyncing: boolean;
  queueSize: number;
  unreadNotifications: number;
  lastSyncTime: number | null;
  error: string | null;
}

export function useEcosystem() {
  const { user } = useAuth();
  const [state, setState] = useState<EcosystemState>({
    isInitialized: false,
    isOnline: navigator.onLine,
    isSyncing: false,
    queueSize: 0,
    unreadNotifications: 0,
    lastSyncTime: null,
    error: null
  });

  useEffect(() => {
    if (!user) {
      return;
    }

    let mounted = true;

    const initializeEcosystem = async () => {
      try {
        await realtimeSync.initialize(user.id);
        await stateSyncManager.initialize(user.id);

        if (mounted) {
          setState(prev => ({
            ...prev,
            isInitialized: true,
            queueSize: offlineQueue.getQueueSize(),
            unreadNotifications: notificationService.getUnreadCount()
          }));
        }
      } catch (error) {
        console.error('Failed to initialize ecosystem:', error);
        if (mounted) {
          setState(prev => ({
            ...prev,
            error: error instanceof Error ? error.message : 'Initialization failed'
          }));
        }
      }
    };

    initializeEcosystem();

    const subscriptions = [
      eventBus.on(APP_EVENTS.SYNC_STARTED, () => {
        if (mounted) {
          setState(prev => ({ ...prev, isSyncing: true }));
        }
      }),

      eventBus.on(APP_EVENTS.SYNC_COMPLETED, () => {
        if (mounted) {
          setState(prev => ({
            ...prev,
            isSyncing: false,
            queueSize: offlineQueue.getQueueSize(),
            lastSyncTime: Date.now()
          }));
        }
      }),

      eventBus.on(APP_EVENTS.SYNC_FAILED, (data: any) => {
        if (mounted) {
          setState(prev => ({
            ...prev,
            isSyncing: false,
            error: data.error || 'Sync failed'
          }));
        }
      }),

      eventBus.on(APP_EVENTS.OFFLINE_MODE_ENABLED, () => {
        if (mounted) {
          setState(prev => ({ ...prev, isOnline: false }));
        }
      }),

      eventBus.on(APP_EVENTS.OFFLINE_MODE_DISABLED, () => {
        if (mounted) {
          setState(prev => ({ ...prev, isOnline: true }));
        }
      }),

      eventBus.on(APP_EVENTS.NOTIFICATION_RECEIVED, () => {
        if (mounted) {
          setState(prev => ({
            ...prev,
            unreadNotifications: notificationService.getUnreadCount()
          }));
        }
      }),

      eventBus.on(APP_EVENTS.NOTIFICATION_READ, () => {
        if (mounted) {
          setState(prev => ({
            ...prev,
            unreadNotifications: notificationService.getUnreadCount()
          }));
        }
      })
    ];

    return () => {
      mounted = false;
      subscriptions.forEach(sub => sub.unsubscribe());
      realtimeSync.disconnect();
      stateSyncManager.stop();
    };
  }, [user]);

  const forceSync = async () => {
    if (!user) return;

    try {
      await stateSyncManager.forceSync(user.id);
      await offlineQueue.processQueue();
    } catch (error) {
      console.error('Force sync failed:', error);
    }
  };

  const clearOfflineQueue = () => {
    offlineQueue.clear();
    setState(prev => ({ ...prev, queueSize: 0 }));
  };

  const clearNotifications = () => {
    notificationService.clear();
    setState(prev => ({ ...prev, unreadNotifications: 0 }));
  };

  const searchContent = (query: string, limit?: number) => {
    return searchIndex.search(query, { limit });
  };

  return {
    ...state,
    forceSync,
    clearOfflineQueue,
    clearNotifications,
    searchContent,
    notifications: notificationService.getAll(),
    unreadNotifications: notificationService.getUnread()
  };
}
