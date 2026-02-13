import { useState, useCallback, useRef } from 'react';

interface UndoRedoConfig<T> {
  maxHistory?: number;
  onChange?: (state: T) => void;
}

export function useUndoRedo<T>(
  initialState: T,
  config: UndoRedoConfig<T> = {}
) {
  const { maxHistory = 10, onChange } = config;

  const [currentIndex, setCurrentIndex] = useState(0);
  const history = useRef<T[]>([initialState]);

  const setState = useCallback((newState: T | ((prev: T) => T)) => {
    const state = typeof newState === 'function'
      ? (newState as (prev: T) => T)(history.current[currentIndex])
      : newState;

    const newHistory = history.current.slice(0, currentIndex + 1);
    newHistory.push(state);

    if (newHistory.length > maxHistory) {
      newHistory.shift();
    } else {
      setCurrentIndex(prev => prev + 1);
    }

    history.current = newHistory;
    onChange?.(state);
  }, [currentIndex, maxHistory, onChange]);

  const undo = useCallback(() => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      onChange?.(history.current[newIndex]);
    }
  }, [currentIndex, onChange]);

  const redo = useCallback(() => {
    if (currentIndex < history.current.length - 1) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      onChange?.(history.current[newIndex]);
    }
  }, [currentIndex, onChange]);

  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.current.length - 1;

  const reset = useCallback(() => {
    history.current = [initialState];
    setCurrentIndex(0);
    onChange?.(initialState);
  }, [initialState, onChange]);

  const getHistory = useCallback(() => {
    return history.current.slice();
  }, []);

  return {
    state: history.current[currentIndex],
    setState,
    undo,
    redo,
    canUndo,
    canRedo,
    reset,
    getHistory,
    historyLength: history.current.length,
    currentIndex
  };
}

interface Action {
  type: string;
  data: any;
  undo: () => void;
  redo: () => void;
  timestamp: number;
}

export class ActionHistory {
  private history: Action[] = [];
  private currentIndex = -1;
  private maxHistory: number;

  constructor(maxHistory = 10) {
    this.maxHistory = maxHistory;
  }

  addAction(action: Omit<Action, 'timestamp'>): void {
    const newAction = {
      ...action,
      timestamp: Date.now()
    };

    this.history = this.history.slice(0, this.currentIndex + 1);
    this.history.push(newAction);

    if (this.history.length > this.maxHistory) {
      this.history.shift();
    } else {
      this.currentIndex++;
    }
  }

  undo(): boolean {
    if (!this.canUndo()) return false;

    const action = this.history[this.currentIndex];
    action.undo();
    this.currentIndex--;
    return true;
  }

  redo(): boolean {
    if (!this.canRedo()) return false;

    this.currentIndex++;
    const action = this.history[this.currentIndex];
    action.redo();
    return true;
  }

  canUndo(): boolean {
    return this.currentIndex >= 0;
  }

  canRedo(): boolean {
    return this.currentIndex < this.history.length - 1;
  }

  clear(): void {
    this.history = [];
    this.currentIndex = -1;
  }

  getHistory(): Action[] {
    return this.history.slice();
  }

  getCurrentIndex(): number {
    return this.currentIndex;
  }
}
