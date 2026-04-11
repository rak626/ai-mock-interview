import type { ReactNode } from 'react';

export interface ErrorMessageProps {
  children: ReactNode;
  className?: string;
}

export function ErrorMessage({ children, className = '' }: ErrorMessageProps) {
  return (
    <div
      className={`
        flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/30 p-4
        text-red-400 text-sm
        ${className}
      `.trim()}
      role="alert"
    >
      <svg
        className="h-5 w-5 shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <span>{children}</span>
    </div>
  );
}

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`
        flex flex-col items-center justify-center py-12 px-4 text-center
        ${className}
      `.trim()}
    >
      {icon && (
        <div className="mb-4 text-slate-500">{icon}</div>
      )}
      <h3 className="mb-2 text-lg font-medium text-white">{title}</h3>
      {description && (
        <p className="mb-4 max-w-sm text-sm text-slate-400">{description}</p>
      )}
      {action}
    </div>
  );
}
