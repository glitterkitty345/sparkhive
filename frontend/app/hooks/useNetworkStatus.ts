"use client";

import { useState, useEffect, useCallback } from "react";

interface NetworkStatus {
  isOnline: boolean;
  wasOffline: boolean;
  connectionType: string | null;
  effectiveType: string | null;
}

interface NavigatorWithConnection extends Navigator {
  connection?: {
    type?: string;
    effectiveType?: string;
    addEventListener?: (event: string, handler: () => void) => void;
    removeEventListener?: (event: string, handler: () => void) => void;
  };
  mozConnection?: {
    type?: string;
    effectiveType?: string;
  };
  webkitConnection?: {
    type?: string;
    effectiveType?: string;
  };
}

export function useNetworkStatus(): NetworkStatus {
  const [isOnline, setIsOnline] = useState(() =>
    typeof window !== "undefined" ? navigator.onLine : true,
  );
  const [wasOffline, setWasOffline] = useState(false);
  const [connectionType, setConnectionType] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const nav = navigator as NavigatorWithConnection;
    const connection =
      nav.connection || nav.mozConnection || nav.webkitConnection;
    return connection?.type || null;
  });
  const [effectiveType, setEffectiveType] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const nav = navigator as NavigatorWithConnection;
    const connection =
      nav.connection || nav.mozConnection || nav.webkitConnection;
    return connection?.effectiveType || null;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const nav = navigator as NavigatorWithConnection;
    const connection =
      nav.connection || nav.mozConnection || nav.webkitConnection;

    const handleOnline = () => {
      setIsOnline(true);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setWasOffline(true);
    };

    const handleConnectionChange = () => {
      if (connection) {
        setConnectionType(connection.type || null);
        setEffectiveType(connection.effectiveType || null);
      }
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    if (
      connection &&
      "addEventListener" in connection &&
      typeof connection.addEventListener === "function"
    ) {
      connection.addEventListener("change", handleConnectionChange);
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);

      if (
        connection &&
        "removeEventListener" in connection &&
        typeof connection.removeEventListener === "function"
      ) {
        connection.removeEventListener("change", handleConnectionChange);
      }
    };
  }, []);

  return {
    isOnline,
    wasOffline,
    connectionType,
    effectiveType,
  };
}

export function useConnectionBanner() {
  const { isOnline, wasOffline } = useNetworkStatus();
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);

  const showOfflineBanner = !isOnline;
  const showBackOnlineBanner = wasOffline && isOnline && dismissedAt === null;
  const showBanner = showOfflineBanner || showBackOnlineBanner;

  const bannerMessage = !isOnline
    ? "You're offline. Some features may not work."
    : showBackOnlineBanner
      ? "You're back online!"
      : "";

  const bannerType: "offline" | "back-online" | null = !isOnline
    ? "offline"
    : showBackOnlineBanner
      ? "back-online"
      : null;

  useEffect(() => {
    if (showBackOnlineBanner) {
      const timer = setTimeout(() => {
        setDismissedAt(Date.now());
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [showBackOnlineBanner]);

  const dismissBanner = useCallback(() => {
    setDismissedAt(Date.now());
  }, []);

  return {
    showBanner,
    bannerMessage,
    bannerType,
    dismissBanner,
    isOnline,
  };
}