export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface ErrorLog {
  id: string;
  timestamp: number;
  message: string;
  stack?: string;
  severity: ErrorSeverity;
  context?: Record<string, any>;
  userId?: string;
  url?: string;
  userAgent?: string;
}

class ErrorLogger {
  private logs: ErrorLog[] = [];
  private maxLogs = 100;
  private listeners: Array<(log: ErrorLog) => void> = [];

  log(
    error: Error | string,
    severity: ErrorSeverity = ErrorSeverity.MEDIUM,
    context?: Record<string, any>
  ): void {
    const errorLog: ErrorLog = {
      id: this.generateId(),
      timestamp: Date.now(),
      message: typeof error === 'string' ? error : error.message,
      stack: typeof error === 'object' ? error.stack : undefined,
      severity,
      context,
      url: window.location.href,
      userAgent: navigator.userAgent
    };

    this.logs.unshift(errorLog);

    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }

    this.notifyListeners(errorLog);

    if (severity === ErrorSeverity.CRITICAL || severity === ErrorSeverity.HIGH) {
      this.sendToMonitoring(errorLog);
    }

    if (process.env.NODE_ENV === 'development') {
      console.error('[ErrorLogger]', errorLog);
    }
  }

  logLow(error: Error | string, context?: Record<string, any>): void {
    this.log(error, ErrorSeverity.LOW, context);
  }

  logMedium(error: Error | string, context?: Record<string, any>): void {
    this.log(error, ErrorSeverity.MEDIUM, context);
  }

  logHigh(error: Error | string, context?: Record<string, any>): void {
    this.log(error, ErrorSeverity.HIGH, context);
  }

  logCritical(error: Error | string, context?: Record<string, any>): void {
    this.log(error, ErrorSeverity.CRITICAL, context);
  }

  getLogs(): ErrorLog[] {
    return this.logs.slice();
  }

  getLogsBySeverity(severity: ErrorSeverity): ErrorLog[] {
    return this.logs.filter(log => log.severity === severity);
  }

  clearLogs(): void {
    this.logs = [];
  }

  subscribe(listener: (log: ErrorLog) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners(log: ErrorLog): void {
    this.listeners.forEach(listener => {
      try {
        listener(log);
      } catch (error) {
        console.error('Error in error listener:', error);
      }
    });
  }

  private async sendToMonitoring(log: ErrorLog): Promise<void> {
    try {
      await fetch('/api/errors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(log)
      });
    } catch (error) {
      console.error('Failed to send error to monitoring:', error);
    }
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  downloadLogs(): void {
    const data = this.exportLogs();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `error-logs-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

export const errorLogger = new ErrorLogger();

export function setupGlobalErrorHandlers(): void {
  window.addEventListener('error', (event) => {
    errorLogger.logHigh(event.error || event.message, {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    errorLogger.logHigh(
      event.reason instanceof Error ? event.reason : String(event.reason),
      {
        type: 'unhandledrejection'
      }
    );
  });
}

export function captureException(
  error: Error,
  context?: Record<string, any>
): void {
  errorLogger.logHigh(error, context);
}

export function captureMessage(
  message: string,
  severity: ErrorSeverity = ErrorSeverity.MEDIUM,
  context?: Record<string, any>
): void {
  errorLogger.log(message, severity, context);
}

export interface BreadcrumbData {
  category: string;
  message: string;
  level: 'debug' | 'info' | 'warning' | 'error';
  data?: Record<string, any>;
}

class BreadcrumbTracker {
  private breadcrumbs: Array<BreadcrumbData & { timestamp: number }> = [];
  private maxBreadcrumbs = 50;

  add(breadcrumb: BreadcrumbData): void {
    this.breadcrumbs.push({
      ...breadcrumb,
      timestamp: Date.now()
    });

    if (this.breadcrumbs.length > this.maxBreadcrumbs) {
      this.breadcrumbs.shift();
    }
  }

  getBreadcrumbs(): Array<BreadcrumbData & { timestamp: number }> {
    return this.breadcrumbs.slice();
  }

  clear(): void {
    this.breadcrumbs = [];
  }
}

export const breadcrumbTracker = new BreadcrumbTracker();

export function addBreadcrumb(breadcrumb: BreadcrumbData): void {
  breadcrumbTracker.add(breadcrumb);
}
