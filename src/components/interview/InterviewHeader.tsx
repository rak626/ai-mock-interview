'use client';

import {Timer} from './Timer';
import {LanguageSelector} from './LanguageSelector';
import {Button} from '~/components/ui';

interface QuestionSourceMetadata {
    source?: string | null;
    sourceTitle?: string | null;
    sourceUrl?: string | null;
    source_url?: string | null;
    askedCompany?: string | null;
    asked_company?: string | null;
    askedRound?: string | null;
    asked_round?: string | null;
    askedAt?: string | null;
    asked_at?: string | null;
}

export interface InterviewHeaderProps {
    interview: {
        company: string;
        role: string;
        round: number;
    };
    question?: {
        title?: string;
        sourceMetadata?: QuestionSourceMetadata | null;
        source_metadata?: QuestionSourceMetadata | null;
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
                                    question,
                                    timeLeft,
                                    selectedLanguage,
                                    onLanguageChange,
                                    onSubmit,
                                    onExit,
                                    isSubmitting = false,
                                    className = '',
                                }: InterviewHeaderProps) {
    const sourceMetadata = question?.sourceMetadata ?? question?.source_metadata ?? null;
    const source = getWebsiteName(
        sourceMetadata?.source,
        sourceMetadata?.sourceUrl ?? sourceMetadata?.source_url
    );
    const askedCompany = sanitizeValue(sourceMetadata?.askedCompany ?? sourceMetadata?.asked_company);
    const askedRound = sanitizeValue(sourceMetadata?.askedRound ?? sourceMetadata?.asked_round);
    const askedAt = classifyAskedAt(sourceMetadata?.askedAt ?? sourceMetadata?.asked_at);

    return (
        <header className={`shrink-0 bg-slate-800 px-4 py-2 ${className}`}>
            <div className="flex items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-200">
                    <span className="rounded bg-slate-700 px-2 py-1 font-semibold text-white">{interview.company}</span>
                    <span className="rounded bg-slate-700 px-2 py-1">{interview.role}</span>
                    <span className="rounded bg-slate-700 px-2 py-1">Round {interview.round}</span>
                    {source !== 'Unknown' && <span className="rounded bg-slate-700 px-2 py-1">Source: {source}</span>}
                    {askedAt !== 'Unknown' &&
                        <span className="rounded bg-slate-700 px-2 py-1">Asked At: {askedAt}</span>}
                </div>
                <div className="flex items-center gap-3">
                    <Timer initialSeconds={timeLeft} className="text-lg"/>
                    <LanguageSelector value={selectedLanguage} onChange={onLanguageChange}/>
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
            </div>
        </header>
    );
}

function sanitizeValue(value: string | null | undefined): string {
    const clean = value?.trim();
    return clean && clean.length > 0 ? clean : 'Unknown';
}

function getWebsiteName(rawSource: string | null | undefined, rawUrl: string | null | undefined): string {
    const byUrl = extractWebsiteFromUrl(rawUrl);
    if (byUrl) return byUrl;

    const source = rawSource?.trim();
    if (!source) return 'Unknown';

    const lower = source.toLowerCase();
    if (lower.includes('leetcode')) return 'LeetCode';
    if (lower.includes('geeksforgeeks') || lower.includes('gfg')) return 'GeeksforGeeks';
    if (lower.includes('medium')) return 'Medium';
    if (lower.includes('prephub')) return 'Prephub';
    if (lower.includes('reddit')) return 'Reddit';

    return source;
}

function extractWebsiteFromUrl(rawUrl: string | null | undefined): string | null {
    const urlValue = rawUrl?.trim();
    if (!urlValue) return null;

    try {
        const parsed = new URL(urlValue);
        const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

        if (host.includes('leetcode')) return 'LeetCode';
        if (host.includes('geeksforgeeks')) return 'GeeksforGeeks';
        if (host.includes('medium')) return 'Medium';
        if (host.includes('prephub')) return 'Prephub';
        if (host.includes('reddit')) return 'Reddit';

        const first = host.split('.')[0];
        if (!first) return null;

        return first.charAt(0).toUpperCase() + first.slice(1);
    } catch {
        return null;
    }
}

function classifyAskedAt(value: string | null | undefined): string {
    const raw = value?.trim();
    if (!raw) return 'Unknown';

    const lower = raw.toLowerCase();
    if (lower.includes('last 2')) return 'in last 2 months';
    if (lower.includes('last 6')) return 'in last 6 months';
    if (lower.includes('more than 6')) return 'more than 6 months';

    const parsed = parseDateLike(raw);
    if (!parsed) return 'Unknown';

    const now = new Date();
    const monthDelta = (now.getUTCFullYear() - parsed.getUTCFullYear()) * 12 + (now.getUTCMonth() - parsed.getUTCMonth());

    if (monthDelta <= 2) return 'in last 2 months';
    if (monthDelta <= 6) return 'in last 6 months';
    return 'more than 6 months';
}

function parseDateLike(raw: string): Date | null {
    if (/^\d{4}-\d{2}$/.test(raw)) {
        const parsed = new Date(`${raw}-01T00:00:00Z`);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        const parsed = new Date(`${raw}T00:00:00Z`);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}
