import { ReactNode } from 'react';

export interface ConfirmationOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  requireTyping?: boolean;
  confirmPhrase?: string;
}

export type ConfirmFunction = (options: ConfirmationOptions) => Promise<boolean>;

let confirmHandler: ConfirmFunction | null = null;

export function setConfirmHandler(handler: ConfirmFunction): void {
  confirmHandler = handler;
}

export async function confirmAction(options: ConfirmationOptions): Promise<boolean> {
  if (!confirmHandler) {
    return window.confirm(`${options.title}\n\n${options.message}`);
  }

  return confirmHandler(options);
}

export async function confirmDelete(itemName: string, itemType = 'item'): Promise<boolean> {
  return confirmAction({
    title: `Delete ${itemType}?`,
    message: `Are you sure you want to delete "${itemName}"? This action cannot be undone.`,
    confirmText: 'Delete',
    cancelText: 'Cancel',
    destructive: true
  });
}

export async function confirmOverwrite(filename: string): Promise<boolean> {
  return confirmAction({
    title: 'Overwrite existing file?',
    message: `A file named "${filename}" already exists. Do you want to replace it?`,
    confirmText: 'Replace',
    cancelText: 'Cancel',
    destructive: false
  });
}

export async function confirmDataLoss(): Promise<boolean> {
  return confirmAction({
    title: 'Unsaved changes',
    message: 'You have unsaved changes. Are you sure you want to leave? Your changes will be lost.',
    confirmText: 'Leave',
    cancelText: 'Stay',
    destructive: true
  });
}

export async function confirmAccountDeletion(email: string): Promise<boolean> {
  return confirmAction({
    title: 'Delete Account',
    message: `This will permanently delete your account and all associated data. To confirm, please type "${email}" below.`,
    confirmText: 'Delete Account',
    cancelText: 'Cancel',
    destructive: true,
    requireTyping: true,
    confirmPhrase: email
  });
}

export async function confirmBulkAction(
  count: number,
  action: string
): Promise<boolean> {
  return confirmAction({
    title: `${action} ${count} items?`,
    message: `Are you sure you want to ${action.toLowerCase()} ${count} items?`,
    confirmText: action,
    cancelText: 'Cancel',
    destructive: action.toLowerCase().includes('delete')
  });
}

export function preventNavigation(shouldPrevent: boolean): void {
  if (shouldPrevent) {
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
      return '';
    };

    window.addEventListener('beforeunload', handler);

    return () => {
      window.removeEventListener('beforeunload', handler);
    };
  }
}

export function usePreventNavigation(hasUnsavedChanges: boolean): void {
  if (typeof window === 'undefined') return;

  const handler = (e: BeforeUnloadEvent) => {
    if (hasUnsavedChanges) {
      e.preventDefault();
      e.returnValue = '';
      return '';
    }
  };

  window.addEventListener('beforeunload', handler);

  return () => {
    window.removeEventListener('beforeunload', handler);
  };
}
