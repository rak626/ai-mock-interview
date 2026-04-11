import { useState, useEffect, useCallback, useRef } from 'react';

export interface UseTimerOptions {
  initialSeconds: number;
  onComplete?: () => void;
  autoStart?: boolean;
}

export interface UseTimerReturn {
  seconds: number;
  isRunning: boolean;
  isComplete: boolean;
  isWarning: boolean;
  start: () => void;
  pause: () => void;
  reset: () => void;
  formatTime: () => string;
  formatted: string;
}

export function useTimer({
  initialSeconds,
  onComplete,
  autoStart = false,
}: UseTimerOptions): UseTimerReturn {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isComplete, setIsComplete] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setSeconds(initialSeconds);
    setIsRunning(false);
    setIsComplete(false);
  }, [initialSeconds]);

  const formatTime = useCallback(() => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, [seconds]);

  useEffect(() => {
    if (isRunning && seconds > 0) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsComplete(true);
            onCompleteRef.current?.();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, seconds]);

  const isWarning = seconds < 300 && seconds > 0;

  return {
    seconds,
    isRunning,
    isComplete,
    isWarning,
    start,
    pause,
    reset,
    formatTime,
    formatted: formatTime(),
  };
}

export function useCountdown(targetDate: Date | null) {
  const [seconds, setSeconds] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (!targetDate) return;

    const calculateSeconds = () => {
      const diff = targetDate.getTime() - Date.now();
      return Math.max(0, Math.ceil(diff / 1000));
    };

    setSeconds(calculateSeconds());

    const interval = setInterval(() => {
      const remaining = calculateSeconds();
      setSeconds(remaining);
      
      if (remaining <= 0) {
        setIsComplete(true);
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  const formatTime = useCallback(() => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, [seconds]);

  return {
    seconds,
    isComplete,
    formatTime,
    formatted: formatTime(),
  };
}
