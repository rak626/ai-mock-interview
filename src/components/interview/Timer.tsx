'use client';

import { useTimer } from '~/hooks';

export interface TimerProps {
  initialSeconds: number;
  onComplete?: () => void;
  autoStart?: boolean;
  className?: string;
}

export function Timer({ initialSeconds, onComplete, autoStart = true, className = '' }: TimerProps) {
  const { formatted, isWarning } = useTimer({
    initialSeconds,
    onComplete,
    autoStart,
  });

  return (
    <span className={`font-bold ${isWarning ? 'text-red-500' : 'text-white'} ${className}`}>
      {formatted}
    </span>
  );
}
