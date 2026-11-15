"use client";

import { useState, useEffect } from "react";
import type React from "react";
import BackButton from "@/app/components/BackButton";
import { useRouter } from "next/navigation";
import ideaAPI from "@/lib/api/idea";
import { useAuth } from "@/app/hooks/useAuth";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import IdeaForm from "@/app/components/IdeaForm";
import { PageLoader } from "@/app/components/Loading";
import { useToast } from "@/app/components/Toast";
import { getErrorMessage, logError } from "@/lib/errors";

export default function SubmitPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: isAuthLoading } = useAuth();
  const { error: showError } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [submittedIdeaId, setSubmittedIdeaId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthLoading && !isLoggedIn) {
      const next = encodeURIComponent(window.location.pathname || "/");
      router.push(`/login?next=${next}`);
    }
  }, [isAuthLoading, isLoggedIn, router]);

  const handleCreate = async (vals: {
    title: string;
    category: string;
    raw_submission: string;
    summary: string;
  }) => {
    setIsLoading(true);
    try {
      const result = await ideaAPI.createIdea(vals);
      if (result.status === 200 && result.data) {
        setSubmittedIdeaId(result.data._id);
        setShowSuccessModal(true);
      } else {
        throw new Error(result.message || "Failed to submit idea");
      }
    } catch (err: unknown) {
      logError(err, "handleCreate");
      const message = getErrorMessage(err);
      showError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewIdea = () => {
    if (submittedIdeaId) {
      router.push(`/idea/${submittedIdeaId}`);
    }
  };

  const handleGoToMyIdeas = () => {
    router.push("/my-ideas");
  };

  if (isAuthLoading || !isLoggedIn) {
    return <PageLoader message="Loading..." />;
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <Header />

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-300">
            {/* Success Icon */}
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold text-primary text-center mb-3">
              Idea Submitted Successfully!
            </h2>

            {/* Message */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-3">
                <svg
                  className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="text-sm text-blue-700">
                  <strong>Note:</strong> New submissions require moderator
                  approval before appearing publicly. You can track your
                  submission status in &ldquo;My Ideas&rdquo;.
                </p>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleGoToMyIdeas}
                className="flex-1 px-4 py-3 text-sm font-semibold text-primary bg-primary/10 rounded-xl hover:bg-primary/20 transition-colors"
              >
                Go to My Ideas
              </button>
              <button
                onClick={handleViewIdea}
                className="flex-1 px-4 py-3 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-green-700 transition-colors"
              >
                View Submission
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-28 lg:py-32">
        <div className="bg-white p-8 sm:p-12 rounded-3xl shadow-xl shadow-overlay/5 relative overflow-hidden">
          {/* Subtle green accent line at top */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-green-500 to-emerald-400"></div>

          {/* Header */}
          <div className="mb-8">
            <BackButton
              fallback="/discover"
              className="inline-flex items-center gap-2 text-neutral-500 hover:text-primary transition-colors mb-6"
            >
              Back
            </BackButton>
            <h1 className="text-3xl sm:text-4xl font-bold text-primary mb-3">
              Submit Your Idea
            </h1>
            <p className="text-neutral-500">
              Share your innovative concept with the Sparkhive community. Great
              ideas deserve to be heard.
            </p>
          </div>

          <IdeaForm
            onSubmit={handleCreate}
            submitLabel="Submit Idea"
            disabled={isLoading}
          />

          {/* Disclaimer */}
          <div className="mt-8 pt-6 border-t border-zinc-100">
            <div className="flex items-start gap-2">
              <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0"></span>
              <p className="text-sm text-neutral-500 leading-relaxed">
                <span className="font-medium text-neutral-600">
                  Disclaimer:
                </span>{" "}
                Ideas on Sparkhive may be speculative, incomplete, or exploratory
                by design. This platform exists to surface possibility—not final
                answers.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}