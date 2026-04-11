'use client';

import { Button } from '~/components/ui';

export interface ExitWarningProps {
  isOpen: boolean;
  warningCount: number;
  onContinue: () => void;
  onExit: () => void;
}

export function ExitWarning({ isOpen, warningCount, onContinue, onExit }: ExitWarningProps) {
  if (!isOpen) return null;

  const isFinalWarning = warningCount >= 2;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
      <div className="w-full max-w-md rounded-lg bg-slate-800 p-6 text-center">
        <h3 className="mb-2 text-xl font-bold text-white">End Interview?</h3>
        <p className="mb-6 text-slate-400">
          {isFinalWarning
            ? "This is your final warning. Exiting again will end the interview."
            : `Warning ${warningCount + 1}/3: Are you sure you want to end the interview?`}
        </p>
        <div className="flex justify-center gap-4">
          <Button onClick={onContinue} variant="primary">
            Continue Interview
          </Button>
          <Button onClick={onExit} variant="danger">
            End Interview
          </Button>
        </div>
      </div>
    </div>
  );
}
