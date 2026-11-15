"use client";

import { useRouter } from "next/navigation";
import React from "react";

interface BackButtonProps {
  fallback?: string;
  className?: string;
  children?: React.ReactNode;
}

export default function BackButton({
  fallback = "/",
  className,
  children,
}: BackButtonProps) {
  const router = useRouter();

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      if (typeof window !== "undefined" && window.history.length > 1) {
        router.back();
      } else {
        router.push(fallback);
      }
    } catch {
      router.push(fallback);
    }
  };

  return (
    <button onClick={onClick} className={className}>
      <svg
        className="w-4 h-4 inline-block mr-2"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 19l-7-7 7-7"
        />
      </svg>
      {children}
    </button>
  );
}
