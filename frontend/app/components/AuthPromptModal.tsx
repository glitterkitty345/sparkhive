"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  action: "vote" | "bookmark" | "submit" | "comment" | "submit a hypothesis";
  currentPath?: string;
}

export default function AuthPromptModal({
  isOpen,
  onClose,
  action,
  currentPath,
}: AuthPromptModalProps) {
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const getActionText = () => {
    switch (action) {
      case "vote":
        return {
          title: "Sign in to vote",
          description:
            "Join our community to upvote ideas you find interesting and help surface the best content.",
          icon: (
            <svg
              className="w-12 h-12 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 15l7-7 7 7"
              />
            </svg>
          ),
        };
      case "bookmark":
        return {
          title: "Sign in to bookmark",
          description:
            "Save ideas you love for future reference and build your personal collection of inspiration.",
          icon: (
            <svg
              className="w-12 h-12 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
              />
            </svg>
          ),
        };
      case "submit":
        return {
          title: "Sign in to submit ideas",
          description:
            "Share your innovative concepts with the world and get feedback from our community.",
          icon: (
            <svg
              className="w-12 h-12 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
          ),
        };
      case "submit a hypothesis":
        return {
          title: "Sign in to submit",
          description:
            "Join our community to submit your hypothesis and contribute to this open inquiry.",
          icon: (
             <svg
              className="w-12 h-12 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
          ),
        };
      case "comment":
        return {
          title: "Sign in to comment",
          description:
            "Join the conversation and share your thoughts with fellow innovators.",
          icon: (
            <svg
              className="w-12 h-12 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          ),
        };
    }
  };

  const { title, description, icon } = getActionText();

  const handleLogin = () => {
    const next = currentPath
      ? encodeURIComponent(currentPath)
      : encodeURIComponent(window.location.pathname);
    router.push(`/login?next=${next}`);
  };

  const handleSignup = () => {
    const next = currentPath
      ? encodeURIComponent(currentPath)
      : encodeURIComponent(window.location.pathname);
    router.push(`/signup?next=${next}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-primary/40 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 rounded-full transition-colors"
          aria-label="Close"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center">
            {icon}
          </div>
        </div>

        {/* Content */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-primary mb-3">{title}</h2>
          <p className="text-neutral-600 leading-relaxed">{description}</p>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={handleLogin}
            className="w-full px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-hover transition-colors"
          >
            Sign In
          </button>
          <button
            onClick={handleSignup}
            className="w-full px-6 py-3 bg-white text-primary border-2 border-primary rounded-lg font-medium hover:bg-neutral-50 transition-colors"
          >
            Create Account
          </button>
          <button
            onClick={onClose}
            className="w-full px-6 py-2 text-sm text-neutral-600 hover:text-primary transition-colors"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
}
