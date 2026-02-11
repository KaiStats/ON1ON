import { NavigateFunction } from 'react-router-dom';

interface NavigationState {
  previousPath: string | null;
  canGoBack: boolean;
}

class NavigationService {
  private navigate: NavigateFunction | null = null;
  private state: NavigationState = {
    previousPath: null,
    canGoBack: false
  };

  initialize(navigateFunction: NavigateFunction) {
    this.navigate = navigateFunction;
  }

  updateState(currentPath: string) {
    this.state = {
      previousPath: currentPath,
      canGoBack: window.history.length > 1
    };
  }

  goBack(fallbackPath: string = '/dashboard') {
    if (this.state.canGoBack) {
      window.history.back();
    } else if (this.navigate) {
      this.navigate(fallbackPath);
    }
  }

  goTo(path: string, options?: { replace?: boolean; state?: any }) {
    if (!this.navigate) {
      console.error('Navigation not initialized');
      return;
    }

    this.navigate(path, {
      replace: options?.replace,
      state: options?.state
    });
  }

  canNavigateBack(): boolean {
    return this.state.canGoBack;
  }

  getPreviousPath(): string | null {
    return this.state.previousPath;
  }

  safeGoBack(confirmMessage?: string, fallbackPath: string = '/dashboard') {
    if (confirmMessage) {
      if (window.confirm(confirmMessage)) {
        this.goBack(fallbackPath);
      }
    } else {
      this.goBack(fallbackPath);
    }
  }

  getNavigationActions(currentPath: string) {
    return {
      goHome: () => this.goTo('/dashboard'),
      goBack: () => this.goBack('/dashboard'),
      goToReports: () => this.goTo('/my-reports'),
      goToSettings: () => this.goTo('/settings'),
      goToAIAdvisor: () => this.goTo('/ai-advisor'),
      canGoBack: this.canNavigateBack(),
      currentPath
    };
  }
}

export const navigationService = new NavigationService();

export function useNavigationService(navigate: NavigateFunction, currentPath: string) {
  navigationService.initialize(navigate);
  navigationService.updateState(currentPath);
  return navigationService.getNavigationActions(currentPath);
}
