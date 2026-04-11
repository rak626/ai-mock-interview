'use client';

import { Timer } from './Timer';
import { LanguageSelector } from './LanguageSelector';
import { Button } from '~/components/ui';

export interface InterviewHeaderProps {
  interview: {
    company: string;
    role: string;
    round: number;
  };
  timeLeft: number;
  selectedLanguage: string;
  onLanguageChange: (language: string) => void;
  onSubmit: () => void;
  onExit: () => void;
  isSubmitting?: boolean;
  className?: string;
}

export function InterviewHeader({
  interview,
  timeLeft,
  selectedLanguage,
  onLanguageChange,
  onSubmit,
  onExit,
  isSubmitting = false,
  className = '',
}: InterviewHeaderProps) {
  return (
    <header className={`flex shrink-0 items-center justify-between bg-slate-800 px-4 py-2 ${className}`}>
      <div className="flex items-center gap-4">
        <span className="font-semibold">{interview.company}</span>
        <span className="text-slate-400">|</span>
        <span className="text-slate-400">{interview.role}</span>
        <span className="text-slate-400">|</span>
        <span className="text-slate-400">Round {interview.round}</span>
      </div>
      <div className="flex items-center gap-3">
        <Timer initialSeconds={timeLeft} className="text-lg" />
        <LanguageSelector value={selectedLanguage} onChange={onLanguageChange} />
        <Button
          onClick={onSubmit}
          variant="success"
          size="sm"
          isLoading={isSubmitting}
        >
          Submit
        </Button>
        <Button onClick={onExit} variant="danger" size="sm">
          Exit
        </Button>
      </div>
    </header>
  );
}
