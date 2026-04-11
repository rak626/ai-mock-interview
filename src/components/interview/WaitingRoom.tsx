'use client';

import { useEffect, useState } from 'react';
import { Button } from '~/components/ui';

export interface WaitingRoomProps {
  interview: {
    company: string;
    role: string;
    round: number;
  };
  scheduledAt: Date | null;
  onStartNow: () => void;
  onEnterFullscreen?: () => void;
}

export function WaitingRoom({ interview, scheduledAt, onStartNow, onEnterFullscreen }: WaitingRoomProps) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (!scheduledAt) return;

    const calculateSeconds = () => {
      const diff = new Date(scheduledAt).getTime() - Date.now();
      return Math.max(0, Math.ceil(diff / 1000));
    };

    setSecondsLeft(calculateSeconds());

    const interval = setInterval(() => {
      const remaining = calculateSeconds();
      setSecondsLeft(remaining);
      
      if (remaining <= 0) {
        setIsComplete(true);
        onStartNow();
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [scheduledAt, onStartNow]);

  const handleStart = () => {
    onEnterFullscreen?.();
    onStartNow();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex h-screen items-center justify-center bg-slate-900 text-white">
      <div className="text-center">
        <h1 className="mb-4 text-3xl font-bold">Interview Scheduled</h1>
        <p className="mb-2 text-xl text-slate-400">
          {interview.company} - {interview.role} - Round {interview.round}
        </p>
        {!isComplete && (
          <>
            <div className="mb-8 text-6xl font-bold text-blue-400">
              {formatTime(secondsLeft)}
            </div>
            <p className="mb-6 text-slate-400">Your interview starts in</p>
          </>
        )}
        <Button
          onClick={handleStart}
          variant="success"
          size="lg"
        >
          Start Now
        </Button>
      </div>
    </div>
  );
}
