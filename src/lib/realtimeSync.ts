import { supabase } from './supabase';
import { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import { eventBus, APP_EVENTS } from './eventBus';

interface SyncConfig {
  table: string;
  event: string;
  filter?: string;
  transform?: (payload: any) => any;
}

class RealtimeSync {
  private channels: Map<string, RealtimeChannel> = new Map();
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  async initialize(userId: string): Promise<void> {
    if (this.isConnected) {
      return;
    }

    this.isConnected = true;

    const configs: SyncConfig[] = [
      {
        table: 'revenue_scans',
        event: APP_EVENTS.REPORT_CREATED,
        filter: `user_id=eq.${userId}`,
        transform: (payload) => ({
          id: payload.new.id,
          businessName: payload.new.business_name,
          createdAt: payload.new.created_at,
          status: payload.new.status
        })
      },
      {
        table: 'ai_revenue_alerts',
        event: APP_EVENTS.ALERT_TRIGGERED,
        filter: `user_id=eq.${userId}`,
        transform: (payload) => ({
          id: payload.new.id,
          alertType: payload.new.alert_type,
          priority: payload.new.priority,
          message: payload.new.message,
          createdAt: payload.new.created_at
        })
      },
      {
        table: 'demo_bookings',
        event: APP_EVENTS.BOOKING_CONFIRMED,
        filter: `user_id=eq.${userId}`,
        transform: (payload) => ({
          id: payload.new.id,
          scheduledAt: payload.new.scheduled_at,
          status: payload.new.status
        })
      },
      {
        table: 'user_profiles',
        event: APP_EVENTS.USER_PROFILE_UPDATED,
        filter: `id=eq.${userId}`,
        transform: (payload) => ({
          fullName: payload.new.full_name,
          businessName: payload.new.business_name,
          phone: payload.new.phone
        })
      }
    ];

    for (const config of configs) {
      this.subscribeToTable(config, userId);
    }

    eventBus.emit(APP_EVENTS.SYNC_STARTED);
  }

  private subscribeToTable(config: SyncConfig, userId: string): void {
    const channelName = `${config.table}-${userId}`;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: config.table,
          filter: config.filter
        },
        (payload: RealtimePostgresChangesPayload<any>) => {
          this.handleChange(payload, config);
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`✓ Subscribed to ${config.table}`);
        } else if (status === 'CHANNEL_ERROR') {
          console.error(`✗ Error subscribing to ${config.table}`);
          this.handleReconnect(config, userId);
        }
      });

    this.channels.set(channelName, channel);
  }

  private handleChange(
    payload: RealtimePostgresChangesPayload<any>,
    config: SyncConfig
  ): void {
    const data = config.transform ? config.transform(payload) : payload.new;

    switch (payload.eventType) {
      case 'INSERT':
        eventBus.emit(config.event, data);
        eventBus.emit(APP_EVENTS.SEARCH_INDEX_UPDATE, {
          action: 'add',
          table: config.table,
          data
        });
        break;

      case 'UPDATE':
        eventBus.emit(APP_EVENTS.REPORT_UPDATED, data);
        eventBus.emit(APP_EVENTS.SEARCH_INDEX_UPDATE, {
          action: 'update',
          table: config.table,
          data
        });
        break;

      case 'DELETE':
        eventBus.emit(APP_EVENTS.REPORT_DELETED, { id: payload.old.id });
        eventBus.emit(APP_EVENTS.SEARCH_INDEX_UPDATE, {
          action: 'delete',
          table: config.table,
          id: payload.old.id
        });
        break;
    }
  }

  private async handleReconnect(config: SyncConfig, userId: string): Promise<void> {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      eventBus.emit(APP_EVENTS.SYNC_FAILED, {
        reason: 'max_attempts_reached'
      });
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    await new Promise(resolve => setTimeout(resolve, delay));

    console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    this.subscribeToTable(config, userId);
  }

  async disconnect(): Promise<void> {
    for (const [name, channel] of this.channels) {
      await supabase.removeChannel(channel);
      this.channels.delete(name);
    }

    this.isConnected = false;
    this.reconnectAttempts = 0;
  }

  isActive(): boolean {
    return this.isConnected && this.channels.size > 0;
  }

  getActiveChannels(): string[] {
    return Array.from(this.channels.keys());
  }
}

export const realtimeSync = new RealtimeSync();
