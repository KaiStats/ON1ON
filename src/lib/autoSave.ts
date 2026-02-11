import { useEffect, useRef, useCallback } from 'react';
import { debounce } from '../utils/debounce';

interface AutoSaveConfig<T> {
  data: T;
  onSave: (data: T) => Promise<void>;
  interval?: number;
  enabled?: boolean;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export function useAutoSave<T>({
  data,
  onSave,
  interval = 30000,
  enabled = true,
  onSuccess,
  onError
}: AutoSaveConfig<T>) {
  const lastSavedRef = useRef<string>('');
  const isSavingRef = useRef(false);

  const save = useCallback(async () => {
    if (isSavingRef.current || !enabled) return;

    const currentData = JSON.stringify(data);
    if (currentData === lastSavedRef.current) return;

    isSavingRef.current = true;

    try {
      await onSave(data);
      lastSavedRef.current = currentData;
      onSuccess?.();
    } catch (error) {
      onError?.(error as Error);
    } finally {
      isSavingRef.current = false;
    }
  }, [data, onSave, enabled, onSuccess, onError]);

  const debouncedSave = useCallback(
    debounce(save, 2000),
    [save]
  );

  useEffect(() => {
    if (!enabled) return;

    debouncedSave();

    const intervalId = setInterval(() => {
      save();
    }, interval);

    return () => {
      clearInterval(intervalId);
    };
  }, [data, interval, enabled, save, debouncedSave]);

  return {
    save: () => save(),
    isSaving: isSavingRef.current
  };
}

interface DraftConfig {
  key: string;
  expiryHours?: number;
}

export function saveDraft<T>(config: DraftConfig, data: T): void {
  const { key, expiryHours = 24 } = config;

  const draft = {
    data,
    timestamp: Date.now(),
    expiry: Date.now() + (expiryHours * 60 * 60 * 1000)
  };

  try {
    localStorage.setItem(`draft_${key}`, JSON.stringify(draft));
  } catch (error) {
    console.error('Failed to save draft:', error);
  }
}

export function loadDraft<T>(key: string): T | null {
  try {
    const stored = localStorage.getItem(`draft_${key}`);
    if (!stored) return null;

    const draft = JSON.parse(stored);

    if (Date.now() > draft.expiry) {
      localStorage.removeItem(`draft_${key}`);
      return null;
    }

    return draft.data as T;
  } catch (error) {
    console.error('Failed to load draft:', error);
    return null;
  }
}

export function clearDraft(key: string): void {
  localStorage.removeItem(`draft_${key}`);
}

export function getAllDrafts(): Array<{ key: string; timestamp: number }> {
  const drafts: Array<{ key: string; timestamp: number }> = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith('draft_')) {
      try {
        const stored = localStorage.getItem(key);
        if (stored) {
          const draft = JSON.parse(stored);
          drafts.push({
            key: key.replace('draft_', ''),
            timestamp: draft.timestamp
          });
        }
      } catch (error) {
        console.error('Failed to parse draft:', error);
      }
    }
  }

  return drafts.sort((a, b) => b.timestamp - a.timestamp);
}

export function cleanExpiredDrafts(): void {
  const keys: string[] = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith('draft_')) {
      keys.push(key);
    }
  }

  keys.forEach(key => {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const draft = JSON.parse(stored);
        if (Date.now() > draft.expiry) {
          localStorage.removeItem(key);
        }
      }
    } catch (error) {
      localStorage.removeItem(key);
    }
  });
}
