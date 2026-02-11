import { ToastMessage, ToastType } from '../components/Toast';

let toastIdCounter = 0;
let globalToastCallback: ((message: string, type: ToastType, duration?: number) => void) | null = null;

export function registerGlobalToast(callback: (message: string, type: ToastType, duration?: number) => void) {
  globalToastCallback = callback;
}

export function toast(message: string, type: ToastType = 'info', duration?: number) {
  if (globalToastCallback) {
    globalToastCallback(message, type, duration);
  } else {
    console.warn('Toast system not initialized, falling back to console:', message);
  }
}

export const toastSuccess = (message: string, duration?: number) => toast(message, 'success', duration);
export const toastError = (message: string, duration?: number) => toast(message, 'error', duration);
export const toastWarning = (message: string, duration?: number) => toast(message, 'warning', duration);
export const toastInfo = (message: string, duration?: number) => toast(message, 'info', duration);
