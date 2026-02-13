import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

// Global error handler to catch any early errors
window.addEventListener('error', (event) => {
  console.error('Global error caught:', event.error);
  if (!document.getElementById('root')?.hasChildNodes()) {
    showErrorScreen('Application Error', `${event.error?.message || 'Unknown error'}<br><br>Please refresh the page or contact support.`);
  }
});

// Function to show error screen (XSS-safe using DOM APIs)
function showErrorScreen(title: string, message: string) {
  const container = document.createElement('div');
  container.style.cssText = 'min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); font-family: system-ui, -apple-system, sans-serif; padding: 20px;';

  const card = document.createElement('div');
  card.style.cssText = 'max-width: 600px; background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2); border-radius: 16px; padding: 32px; box-shadow: 0 20px 60px rgba(0,0,0,0.3);';

  const iconContainer = document.createElement('div');
  iconContainer.style.cssText = 'width: 64px; height: 64px; background: rgba(239, 68, 68, 0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 24px;';

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('style', 'width: 32px; height: 32px; color: #ef4444;');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('stroke', 'currentColor');

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute('stroke-width', '2');
  path.setAttribute('d', 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z');

  svg.appendChild(path);
  iconContainer.appendChild(svg);

  const h1 = document.createElement('h1');
  h1.style.cssText = 'color: white; font-size: 24px; font-weight: 700; margin-bottom: 16px;';
  h1.textContent = title;

  const p = document.createElement('p');
  p.style.cssText = 'color: rgba(255,255,255,0.8); margin-bottom: 16px; line-height: 1.6;';
  p.textContent = message;

  const button = document.createElement('button');
  button.style.cssText = 'margin-top: 24px; padding: 12px 24px; background: #10b981; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; width: 100%; transition: background 0.2s;';
  button.textContent = 'Reload Page';
  button.onclick = () => window.location.reload();

  const helpDiv = document.createElement('div');
  helpDiv.style.cssText = 'margin-top: 16px; padding: 16px; background: rgba(0,0,0,0.2); border-radius: 8px; font-size: 12px; color: rgba(255,255,255,0.6);';

  const helpTitle = document.createElement('strong');
  helpTitle.style.cssText = 'color: rgba(255,255,255,0.9);';
  helpTitle.textContent = 'Need help?';

  const emailLine = document.createElement('div');
  emailLine.textContent = 'Email: support@on1on.live';

  const timeLine = document.createElement('div');
  timeLine.textContent = `Time: ${new Date().toISOString()}`;

  helpDiv.appendChild(helpTitle);
  helpDiv.appendChild(emailLine);
  helpDiv.appendChild(timeLine);

  card.appendChild(iconContainer);
  card.appendChild(h1);
  card.appendChild(p);
  card.appendChild(button);
  card.appendChild(helpDiv);
  container.appendChild(card);

  while (document.body.firstChild) {
    document.body.removeChild(document.body.firstChild);
  }
  document.body.appendChild(container);
}

// Check for required environment variables
const requiredEnvVars = [
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY'
];

const missingEnvVars = requiredEnvVars.filter(
  varName => !import.meta.env[varName]
);

if (missingEnvVars.length > 0) {
  console.error('Missing required environment variables:', missingEnvVars);

  // Create error screen with proper DOM manipulation
  const container = document.createElement('div');
  container.style.cssText = 'min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); font-family: system-ui, -apple-system, sans-serif; padding: 20px;';

  const card = document.createElement('div');
  card.style.cssText = 'max-width: 600px; background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2); border-radius: 16px; padding: 32px; box-shadow: 0 20px 60px rgba(0,0,0,0.3);';

  const h1 = document.createElement('h1');
  h1.style.cssText = 'color: white; font-size: 24px; font-weight: 700; margin-bottom: 16px;';
  h1.textContent = 'Configuration Required';

  const p = document.createElement('p');
  p.style.cssText = 'color: rgba(255,255,255,0.8); margin-bottom: 16px; line-height: 1.6;';
  p.textContent = 'This application requires Supabase configuration. Missing environment variables:';

  const ul = document.createElement('ul');
  ul.style.cssText = 'color: rgba(255,255,255,0.9); margin: 16px 0; padding-left: 20px;';
  missingEnvVars.forEach(varName => {
    const li = document.createElement('li');
    li.textContent = varName;
    ul.appendChild(li);
  });

  const helpDiv = document.createElement('div');
  helpDiv.style.cssText = 'margin-top: 16px; padding: 16px; background: rgba(0,0,0,0.2); border-radius: 8px; font-size: 14px; color: rgba(255,255,255,0.8);';
  helpDiv.innerHTML = '<strong style="color: rgba(255,255,255,0.9);">For Netlify Deployment:</strong><br>1. Go to Site Settings → Environment Variables<br>2. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY<br>3. Trigger a new deploy<br><br>Contact support@on1on.live for assistance.';

  card.appendChild(h1);
  card.appendChild(p);
  card.appendChild(ul);
  card.appendChild(helpDiv);
  container.appendChild(card);

  const root = document.getElementById('root');
  if (root) {
    root.innerHTML = '';
    root.appendChild(container);
  }
} else {
  // Lazy load heavy dependencies only when env vars are present
  Promise.all([
    import('@sentry/react'),
    import('./App.tsx'),
    import('./components/ErrorBoundary.tsx'),
    import('./lib/production-safeguards'),
    import('./lib/errorMonitoring'),
    import('./lib/performanceOptimizer'),
  ]).then(([Sentry, AppModule, ErrorBoundaryModule, safeguardsModule, monitoringModule, perfModule]) => {
    const App = AppModule.default;
    const ErrorBoundary = ErrorBoundaryModule.default;
    const { initProductionSafeguards } = safeguardsModule;
    const { errorMonitoring } = monitoringModule;
    const { performanceOptimizer } = perfModule;

    // Initialize performance optimizer
    performanceOptimizer.init();

    // Initialize Sentry error tracking
    const sentryDsn = import.meta.env.VITE_SENTRY_DSN;
    if (sentryDsn) {
      Sentry.init({
        dsn: sentryDsn,
        integrations: [
          Sentry.browserTracingIntegration({
            enableInp: true,
          }),
          Sentry.replayIntegration({
            maskAllText: false,
            blockAllMedia: false,
          }),
          Sentry.httpClientIntegration(),
          Sentry.contextLinesIntegration(),
          Sentry.extraErrorDataIntegration(),
        ],
        tracesSampleRate: import.meta.env.PROD ? 0.2 : 1.0,
        tracePropagationTargets: [
          'localhost',
          /^https:\/\/on1on\.live/,
          /^https:\/\/.*\.netlify\.app/,
        ],
        replaysSessionSampleRate: 0.1,
        replaysOnErrorSampleRate: 1.0,
        environment: import.meta.env.MODE,
        release: import.meta.env.VITE_APP_VERSION || 'development',
        sendDefaultPii: false,
        beforeSend(event, hint) {
          // Filter out all sensitive data
          if (event.request?.cookies) {
            delete event.request.cookies;
          }
          if (event.request?.headers?.Authorization) {
            delete event.request.headers.Authorization;
          }
          if (event.request?.headers?.Cookie) {
            delete event.request.headers.Cookie;
          }
          if (event.user?.email) {
            event.user.email = '[Filtered]';
          }
          if (event.user?.ip_address) {
            event.user.ip_address = null;
          }

          // Add custom context
          event.contexts = {
            ...event.contexts,
            app: {
              name: 'on1on-live',
              version: import.meta.env.VITE_APP_VERSION || 'dev',
            },
          };

          return event;
        },
        ignoreErrors: [
          // Browser extensions
          'top.GLOBALS',
          'originalCreateNotification',
          'canvas.contentDocument',
          'MyApp_RemoveAllHighlights',
          'atomicFindClose',
          // Network errors
          'NetworkError',
          'Network request failed',
          'Failed to fetch',
          // Script loading errors
          'ResizeObserver loop limit exceeded',
          'ResizeObserver loop completed with undelivered notifications',
          // Cancelled requests
          'AbortError',
          'Request aborted',
        ],
        denyUrls: [
          // Browser extensions
          /extensions\//i,
          /^chrome:\/\//i,
          /^moz-extension:\/\//i,
        ],
      });

      // Add user context when available
      const userId = localStorage.getItem('userId');
      if (userId) {
        Sentry.setUser({ id: userId });
      }
    }

    // Initialize production safeguards (disables console.log, React DevTools in production)
    initProductionSafeguards();

    // Initialize error monitoring
    errorMonitoring.initialize();

    // Initialize Web Vitals monitoring in production
    if (import.meta.env.PROD) {
      import('./lib/webVitals').then(({ logWebVitals }) => {
        logWebVitals();
      });
    }

    try {
      const rootElement = document.getElementById('root');
      if (!rootElement) {
        throw new Error('Root element not found');
      }

      createRoot(rootElement).render(
        <StrictMode>
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
        </StrictMode>
      );
    } catch (error) {
      console.error('Failed to mount React app:', error);
      showErrorScreen('Application Error', `Failed to initialize: ${error instanceof Error ? error.message : String(error)}`);
    }
  }).catch((error) => {
    console.error('Failed to load application modules:', error);
    showErrorScreen('Loading Error', `Failed to load application. This may be a connection issue.<br><br>Error: ${error.message}`);
  });
}
// Deploy trigger Fri Feb 13 04:44:16 PST 2026
