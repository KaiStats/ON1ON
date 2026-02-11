import { useState, useRef } from 'react';

export function useIdempotentAction<T extends (...args: any[]) => Promise<any>>(
  action: T,
  options: {
    onSuccess?: (result: any) => void;
    onError?: (error: Error) => void;
  } = {}
) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const requestIdRef = useRef(`req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  const execute = async (...args: Parameters<T>) => {
    if (isProcessing) {
      console.warn('Action already in progress, ignoring duplicate call');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const result = await action(...args);

      if (options.onSuccess) {
        options.onSuccess(result);
      }

      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);

      if (options.onError) {
        options.onError(error);
      }

      setIsProcessing(false);
      throw error;
    }
  };

  const reset = () => {
    setIsProcessing(false);
    setError(null);
    requestIdRef.current = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  return {
    execute,
    isProcessing,
    error,
    reset,
    requestId: requestIdRef.current,
  };
}
