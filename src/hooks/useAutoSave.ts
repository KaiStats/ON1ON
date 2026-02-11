import { useEffect, useRef } from 'react';

interface AutoSaveOptions<T> {
  key: string;
  data: T;
  enabled?: boolean;
  interval?: number;
  onSave?: (data: T) => void;
  onRestore?: (data: T) => void;
}

export function useAutoSave<T>({
  key,
  data,
  enabled = true,
  interval = 30000,
  onSave,
  onRestore,
}: AutoSaveOptions<T>) {
  const dataRef = useRef(data);
  const hasRestoredRef = useRef(false);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    if (!enabled) return;

    if (!hasRestoredRef.current) {
      restoreDraft();
      hasRestoredRef.current = true;
    }

    const intervalId = setInterval(() => {
      saveDraft();
    }, interval);

    const handleBeforeUnload = () => {
      saveDraft();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [enabled, interval, key]);

  const saveDraft = () => {
    try {
      const draft = {
        data: dataRef.current,
        timestamp: Date.now(),
        version: 1,
      };

      localStorage.setItem(`draft_${key}`, JSON.stringify(draft));

      if (onSave) {
        onSave(dataRef.current);
      }

      console.log(`[AutoSave] Draft saved for ${key}`);
    } catch (error) {
      console.error('[AutoSave] Failed to save draft:', error);
    }
  };

  const restoreDraft = () => {
    try {
      const draftStr = localStorage.getItem(`draft_${key}`);
      if (!draftStr) return null;

      const draft = JSON.parse(draftStr);

      const ageMs = Date.now() - draft.timestamp;
      const maxAgeMs = 3600000;

      if (ageMs > maxAgeMs) {
        clearDraft();
        return null;
      }

      if (onRestore) {
        onRestore(draft.data);
      }

      console.log(`[AutoSave] Draft restored for ${key}`);
      return draft.data;
    } catch (error) {
      console.error('[AutoSave] Failed to restore draft:', error);
      return null;
    }
  };

  const clearDraft = () => {
    try {
      localStorage.removeItem(`draft_${key}`);
      console.log(`[AutoSave] Draft cleared for ${key}`);
    } catch (error) {
      console.error('[AutoSave] Failed to clear draft:', error);
    }
  };

  const manualSave = () => {
    saveDraft();
  };

  return {
    saveDraft: manualSave,
    clearDraft,
    restoreDraft,
  };
}

export function saveSessionReturnUrl() {
  try {
    sessionStorage.setItem('returnUrl', window.location.pathname + window.location.search);
  } catch (error) {
    console.error('Failed to save return URL:', error);
  }
}

export function getSessionReturnUrl(): string | null {
  try {
    const url = sessionStorage.getItem('returnUrl');
    sessionStorage.removeItem('returnUrl');
    return url;
  } catch (error) {
    console.error('Failed to get return URL:', error);
    return null;
  }
}
