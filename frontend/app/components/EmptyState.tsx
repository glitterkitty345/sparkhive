"use client";

import Link from "next/link";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  secondaryAction?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  className?: string;
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  className = "",
}: EmptyStateProps) {
  const defaultIcon = (
    <svg
      className="w-12 h-12 text-neutral-300"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
      />
    </svg>
  );

  return (
    <div className={`text-center py-12 px-4 ${className}`}>
      <div className="max-w-sm mx-auto">
        {/* Icon */}
        <div className="w-20 h-20 mx-auto mb-6 bg-neutral-100 rounded-full flex items-center justify-center">
          {icon || defaultIcon}
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-neutral-900 mb-2">{title}</h3>

        {/* Description */}
        {description && (
          <p className="text-neutral-500 mb-6 text-sm">{description}</p>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {action &&
            (action.href ? (
              <Link
                href={action.href}
                className="inline-flex items-center justify-center px-6 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover transition-colors"
              >
                {action.label}
              </Link>
            ) : (
              <button
                onClick={action.onClick}
                className="inline-flex items-center justify-center px-6 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover transition-colors"
              >
                {action.label}
              </button>
            ))}

          {secondaryAction &&
            (secondaryAction.href ? (
              <Link
                href={secondaryAction.href}
                className="inline-flex items-center justify-center px-6 py-3 bg-neutral-100 text-neutral-700 font-medium rounded-xl hover:bg-neutral-200 transition-colors"
              >
                {secondaryAction.label}
              </Link>
            ) : (
              <button
                onClick={secondaryAction.onClick}
                className="inline-flex items-center justify-center px-6 py-3 bg-neutral-100 text-neutral-700 font-medium rounded-xl hover:bg-neutral-200 transition-colors"
              >
                {secondaryAction.label}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}

export function NoIdeasState({
  type = "discover",
  onRefresh,
}: {
  type?: "discover" | "my-ideas" | "bookmarks" | "search" | "questions-fund";
  onRefresh?: () => void;
}) {
  const configs: Record<
    string,
    {
      icon: ReactNode;
      title: string;
      description: string;
      action?: { label: string; href?: string; onClick?: () => void };
      secondaryAction?: { label: string; href?: string; onClick?: () => void };
    }
  > = {
    discover: {
      icon: (
        <svg
          className="w-12 h-12 text-neutral-300"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
          />
        </svg>
      ),
      title: "No ideas yet",
      description:
        "Be the first to share an innovative idea with the community!",
      action: { label: "Submit an Idea", href: "/submit" },
      secondaryAction: onRefresh
        ? { label: "Refresh", onClick: onRefresh }
        : undefined,
    },
    "my-ideas": {
      icon: (
        <svg
          className="w-12 h-12 text-neutral-300"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
          />
        </svg>
      ),
      title: "You haven't submitted any ideas yet",
      description: "Share your innovative thoughts with the Sparkhive community.",
      action: { label: "Submit Your First Idea", href: "/submit" },
    },
    bookmarks: {
      icon: (
        <svg
          className="w-12 h-12 text-neutral-300"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
          />
        </svg>
      ),
      title: "No bookmarked ideas",
      description: "Save interesting ideas to revisit them later.",
      action: { label: "Discover Ideas", href: "/discover" },
    },
    search: {
      icon: (
        <svg
          className="w-12 h-12 text-neutral-300"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      ),
      title: "No matching ideas found",
      description: "Try adjusting your filters or search terms.",
      secondaryAction: onRefresh
        ? { label: "Clear Filters", onClick: onRefresh }
        : undefined,
    },
    "questions-fund": {
      icon: (
        <svg
          className="w-12 h-12 text-neutral-300"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M8 10h8m-8 4h5m-7-9h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2zm6 14h.01"
          />
        </svg>
      ),
      title: "No sponsored questions yet",
      description:
        "Sponsored questions will appear here once partners publish them.",
      secondaryAction: onRefresh
        ? { label: "Refresh", onClick: onRefresh }
        : undefined,
    },
  };

  const config = configs[type];

  return (
    <EmptyState
      icon={config.icon}
      title={config.title}
      description={config.description}
      action={config.action}
      secondaryAction={config.secondaryAction}
    />
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this content. Please try again.",
  onRetry,
  retryLabel = "Try Again",
  showHomeLink = true,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  showHomeLink?: boolean;
}) {
  return (
    <div className="text-center py-12 px-4">
      <div className="max-w-sm mx-auto">
        {/* Error Icon */}
        <div className="w-20 h-20 mx-auto mb-6 bg-red-50 rounded-full flex items-center justify-center">
          <svg
            className="w-10 h-10 text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-neutral-900 mb-2">{title}</h3>

        {/* Description */}
        <p className="text-neutral-500 mb-6 text-sm">{description}</p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {onRetry && (
            <button
              onClick={onRetry}
              className="inline-flex items-center justify-center px-6 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover transition-colors"
            >
              {retryLabel}
            </button>
          )}
          {showHomeLink && (
            <Link
              href="/"
              className="inline-flex items-center justify-center px-6 py-3 bg-neutral-100 text-neutral-700 font-medium rounded-xl hover:bg-neutral-200 transition-colors"
            >
              Go Home
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export function OfflineState({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorState
      title="You're offline"
      description="Please check your internet connection and try again."
      onRetry={onRetry}
      retryLabel="Retry Connection"
      showHomeLink={false}
    />
  );
}
