"use client";

import { AuthProvider } from "@/app/hooks/useAuth";
import { ToastProvider } from "@/app/components/Toast";
import ErrorBoundary from "@/app/components/ErrorBoundary";
import OfflineBanner from "@/app/components/OfflineBanner";
import { type ReactNode } from "react";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <OfflineBanner />
          {children}
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
