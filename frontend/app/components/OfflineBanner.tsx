"use client";

import { useConnectionBanner } from "@/app/hooks/useNetworkStatus";

export default function OfflineBanner() {
  const { showBanner, bannerMessage, bannerType, dismissBanner } =
    useConnectionBanner();

  if (!showBanner) return null;

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-[200] py-2 px-4 text-center text-sm font-medium transition-all duration-300 ${
        bannerType === "offline"
          ? "bg-yellow-500 text-yellow-900"
          : "bg-green-500 text-white"
      }`}
      role="alert"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-3">
        {/* Icon */}
        {bannerType === "offline" ? (
          <svg
            className="w-4 h-4 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414"
            />
          </svg>
        ) : (
          <svg
            className="w-4 h-4 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}

        <span>{bannerMessage}</span>

        {/* Dismiss button */}
        <button
          onClick={dismissBanner}
          className="p-1 rounded hover:bg-black/10 transition-colors"
          aria-label="Dismiss"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
