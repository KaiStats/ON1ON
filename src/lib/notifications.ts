import { eventBus, APP_EVENTS } from './eventBus';
import { triggerHaptic } from './haptics';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
  icon?: string;
  priority: 'low' | 'medium' | 'high';
}

class NotificationService {
  private notifications: Notification[] = [];
  private maxNotifications = 50;
  private storageKey = 'notifications';

  constructor() {
    this.loadNotifications();
    this.setupEventListeners();
    this.requestPermission();
  }

  private loadNotifications(): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        this.notifications = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load notifications:', error);
      this.notifications = [];
    }
  }

  private saveNotifications(): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.notifications));
    } catch (error) {
      console.error('Failed to save notifications:', error);
    }
  }

  private setupEventListeners(): void {
    eventBus.on(APP_EVENTS.REPORT_CREATED, (data: any) => {
      this.add({
        type: 'success',
        title: 'Report Created',
        message: `Your revenue report for ${data.businessName} is ready`,
        actionUrl: `/my-reports?id=${data.id}`,
        actionLabel: 'View Report',
        priority: 'medium'
      });
    });

    eventBus.on(APP_EVENTS.ALERT_TRIGGERED, (data: any) => {
      this.add({
        type: data.priority === 'high' ? 'error' : 'warning',
        title: data.alertType,
        message: data.message,
        actionUrl: `/dashboard?alert=${data.id}`,
        actionLabel: 'View Alert',
        priority: data.priority
      });
    });

    eventBus.on(APP_EVENTS.BOOKING_CONFIRMED, (data: any) => {
      this.add({
        type: 'success',
        title: 'Booking Confirmed',
        message: `Your demo is scheduled for ${new Date(data.scheduledAt).toLocaleDateString()}`,
        actionUrl: `/booking?id=${data.id}`,
        actionLabel: 'View Details',
        priority: 'high'
      });
    });

    eventBus.on(APP_EVENTS.SYNC_COMPLETED, (data: any) => {
      if (data.processed > 0) {
        this.add({
          type: 'success',
          title: 'Sync Complete',
          message: `${data.processed} item${data.processed !== 1 ? 's' : ''} synced successfully`,
          priority: 'low'
        });
      }
    });
  }

  private async requestPermission(): Promise<void> {
    if ('Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch (error) {
        console.debug('Notification permission denied');
      }
    }
  }

  add(options: Omit<Notification, 'id' | 'timestamp' | 'read'>): void {
    const notification: Notification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      read: false,
      ...options
    };

    this.notifications.unshift(notification);

    if (this.notifications.length > this.maxNotifications) {
      this.notifications = this.notifications.slice(0, this.maxNotifications);
    }

    this.saveNotifications();

    eventBus.emit(APP_EVENTS.NOTIFICATION_RECEIVED, notification);

    if (notification.priority === 'high') {
      triggerHaptic('warning');
      this.showBrowserNotification(notification);
    }
  }

  private showBrowserNotification(notification: Notification): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const browserNotif = new Notification(notification.title, {
          body: notification.message,
          icon: '/icon-192.svg',
          badge: '/icon-192.svg',
          tag: notification.id
        });

        browserNotif.onclick = () => {
          window.focus();
          if (notification.actionUrl) {
            window.location.href = notification.actionUrl;
          }
          browserNotif.close();
        };
      } catch (error) {
        console.debug('Failed to show browser notification:', error);
      }
    }
  }

  markAsRead(id: string): void {
    const notification = this.notifications.find(n => n.id === id);
    if (notification && !notification.read) {
      notification.read = true;
      this.saveNotifications();
      eventBus.emit(APP_EVENTS.NOTIFICATION_READ, { id });
    }
  }

  markAllAsRead(): void {
    this.notifications.forEach(n => {
      n.read = true;
    });
    this.saveNotifications();
  }

  dismiss(id: string): void {
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.saveNotifications();
    eventBus.emit(APP_EVENTS.NOTIFICATION_DISMISSED, { id });
  }

  getAll(): Notification[] {
    return [...this.notifications];
  }

  getUnread(): Notification[] {
    return this.notifications.filter(n => !n.read);
  }

  getUnreadCount(): number {
    return this.getUnread().length;
  }

  clear(): void {
    this.notifications = [];
    this.saveNotifications();
  }
}

export const notificationService = new NotificationService();
