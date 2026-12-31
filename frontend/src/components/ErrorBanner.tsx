import { AlertCircle, RotateCcw, X } from 'lucide-react';
import type { ApiErrorInfo } from '../types';

interface ErrorBannerProps {
  error: ApiErrorInfo;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function ErrorBanner({ error, onRetry, onDismiss }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="page-enter rounded-card border border-[#B86A77] bg-[#FAECEF] px-5 py-4 text-[#242923]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#7A323F]"
            aria-hidden="true"
          />
          <div className="min-w-0 space-y-1.5">
            <p className="text-sm font-semibold text-[#5B232D]">{error.title}</p>
            <p className="text-sm leading-relaxed text-[#5B232D]/90">
              {error.message}
            </p>
            {error.details && error.details.length > 0 && (
              <ul className="mt-2 space-y-1 text-sm text-[#5B232D]/90 list-disc pl-5">
                {error.details.map((detail, index) => (
                  <li key={`${detail}-${index}`}>{detail}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#123B30] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#123B30] transition-colors hover:bg-[#123B30] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123B30] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          )}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss error"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#7A323F] transition-colors hover:bg-[#FFFFFF]/70 hover:text-[#5B232D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123B30] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
