"use client";

import { use, useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import AuthPromptModal from "@/app/components/AuthPromptModal";
import InfoModal from "@/app/components/InfoModal";
import ideaAPI from "@/lib/api/idea";
import type { Idea } from "@/lib/api/idea";
import { useAuth } from "@/app/hooks/useAuth";
import AIAnalysisSection from "@/app/components/Idea/AIAnalysisSection";
import { PageLoader } from "@/app/components/Loading";
import { ErrorState } from "@/app/components/EmptyState";
import { useToast } from "@/app/components/Toast";
import { getErrorMessage, logError } from "@/lib/errors";

export default function IdeaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user, isLoggedIn, isLoading: isAuthLoading } = useAuth();
  const { success, error: showError } = useToast();
  const abortControllerRef = useRef<AbortController | null>(null);

  const [idea, setIdea] = useState<Idea | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [localVoteCount, setLocalVoteCount] = useState(0);
  const [localHasVoted, setLocalHasVoted] = useState(false);
  const [localBookmarkCount, setLocalBookmarkCount] = useState(0);
  const [localIsBookmarked, setLocalIsBookmarked] = useState(false);
  const [isVoting, setIsVoting] = useState(false);
  const [isBookmarking, setIsBookmarking] = useState(false);
  const [isRefining, setIsRefining] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalAction, setAuthModalAction] = useState<"vote" | "bookmark">(
    "vote",
  );
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoModalType, setInfoModalType] = useState<
    "own-vote" | "own-bookmark"
  >("own-vote");

  useEffect(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    const fetchIdea = async () => {
      setIsLoading(true);
      setError("");
      try {
        const result = await ideaAPI.getIdea(id);
        if (result.status === 200 && result.data) {
          setIdea(result.data);
          setLocalVoteCount(result.data.voteCount);
          setLocalHasVoted(result.data.hasVoted);
          setLocalBookmarkCount(result.data.bookmarks ?? 0);
          setLocalIsBookmarked(result.data.isBookmarked);
        } else {
          setError(result.message || "Idea not found");
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        logError(err, "fetchIdea");
        const message = getErrorMessage(err);
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchIdea();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [id]);

  const handleDelete = async () => {
    if (!idea) return;
    setIsDeleting(true);
    try {
      const result = await ideaAPI.deleteIdea(idea._id);
      if (result.status === 200) {
        success("Idea deleted successfully");
        router.push("/my-ideas");
      } else {
        const message = result.message || "Failed to delete idea";
        setError(message);
        showError(message);
      }
    } catch (err) {
      logError(err, "handleDelete");
      const message = getErrorMessage(err);
      setError(message);
      showError(message);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleVoteToggle = async () => {
    if (!idea || isVoting) return;

    if (!isLoggedIn) {
      setAuthModalAction("vote");
      setAuthModalOpen(true);
      return;
    }

    if (isOwner) {
      setInfoModalType("own-vote");
      setInfoModalOpen(true);
      return;
    }

    const previousVoteCount = localVoteCount;
    const previousHasVoted = localHasVoted;

    setLocalVoteCount((prev) =>
      localHasVoted ? Math.max(0, prev - 1) : prev + 1,
    );
    setLocalHasVoted(!localHasVoted);

    setIsVoting(true);
    try {
      const result = await ideaAPI.toggleVote(idea._id);

      if (result.status === 200 && result.data) {
        setLocalHasVoted(!!result.data.voted);
      } else {
        setLocalVoteCount(previousVoteCount);
        setLocalHasVoted(previousHasVoted);
      }
    } catch (err) {
      logError(err, "handleVoteToggle");
      setLocalVoteCount(previousVoteCount);
      setLocalHasVoted(previousHasVoted);
      showError("Failed to update vote. Please try again.");
    } finally {
      setIsVoting(false);
    }
  };

  const handleRefine = async () => {
    if (!idea || isRefining) return;
    setIsRefining(true);
    try {
      const result = await ideaAPI.refineIdea(idea._id);
      if (result.status === 200 && result.data) {
        const refreshed = await ideaAPI.getIdea(idea._id);
        if (refreshed.status === 200 && refreshed.data) {
          setIdea(refreshed.data);
          success("Idea refined successfully!");
        } else {
          setIdea(result.data);
        }
      } else {
        const message = result.message || "Failed to refine idea";
        setError(message);
        showError(message);
      }
    } catch (err) {
      logError(err, "handleRefine");
      const message = getErrorMessage(err);
      showError(message);
    } finally {
      setIsRefining(false);
    }
  };

  const handleBookmarkToggle = async () => {
    if (!idea || isBookmarking) return;

    if (!isLoggedIn) {
      setAuthModalAction("bookmark");
      setAuthModalOpen(true);
      return;
    }

    if (isOwner) {
      setInfoModalType("own-bookmark");
      setInfoModalOpen(true);
      return;
    }

    const previousBookmarkCount = localBookmarkCount;
    const previousIsBookmarked = localIsBookmarked;

    setLocalBookmarkCount((prev) =>
      localIsBookmarked ? Math.max(0, prev - 1) : prev + 1,
    );
    setLocalIsBookmarked(!localIsBookmarked);

    setIsBookmarking(true);
    try {
      const result = await ideaAPI.toggleBookmark(idea._id);

      if (result.status === 200 && result.data) {
        setLocalIsBookmarked(!!result.data.bookmarked);
      } else {
        setLocalBookmarkCount(previousBookmarkCount);
        setLocalIsBookmarked(previousIsBookmarked);
      }
    } catch (err) {
      logError(err, "handleBookmarkToggle");
      setLocalBookmarkCount(previousBookmarkCount);
      setLocalIsBookmarked(previousIsBookmarked);
      showError("Failed to update bookmark. Please try again.");
    } finally {
      setIsBookmarking(false);
    }
  };

  const isOwner =
    isLoggedIn && user && idea && user.username === idea.author.username;

  const authorAvatar = idea?.author?.username
    ?.split(" ")
    .map((s: string) => s[0])
    .join("")
    .toUpperCase();

  if (isLoading || isAuthLoading) {
    return <PageLoader message="Loading idea..." />;
  }

  if (error || !idea) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header />
        <main className="pt-24 sm:pt-28 lg:pt-32 px-4">
          <ErrorState
            title="Idea Not Found"
            description={
              error ||
              "The idea you're looking for doesn't exist or has been removed."
            }
            showHomeLink
          />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Clean Article Layout */}
      <article className="pt-24 sm:pt-28 lg:pt-32">
        {/* Header Section */}
        <header className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 sm:pb-8">
          {/* Category & Date */}
          <div className="flex items-center gap-3 mb-6">
            <span className="px-3 py-1 rounded-full bg-[#72b52f] text-white text-xs font-semibold uppercase tracking-wide">
              {idea.category}
            </span>
            <span className="text-neutral-400 text-sm">•</span>
            <time className="text-neutral-500 text-sm">
              {new Date(idea.createdAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </time>
          </div>

          {/* Title - Large and Prominent */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-primary leading-[1.1] tracking-tight mb-6">
            {idea.title}
          </h1>

          {/* Summary - Highlighted */}
          <p className="text-lg sm:text-2xl text-neutral-600 leading-relaxed font-light">
            {idea.summary}
          </p>

          {/* Author Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-8 pt-5 border-t border-neutral-100 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center text-xs font-semibold">
                {authorAvatar}
              </div>
              <div>
                <p className="font-medium text-primary text-sm">
                  {idea.author?.username}
                </p>
                <p className="text-xs text-neutral-500">Author</p>
              </div>
            </div>

            {/* Minimal Action Buttons */}

            <div className="flex items-center gap-2 flex-wrap">
              {!isOwner && (
                <>
                  {/* Vote Button */}
                  <button
                    onClick={handleVoteToggle}
                    disabled={isVoting || !isLoggedIn}
                    className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      localHasVoted
                        ? "bg-primary text-white"
                        : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <svg
                      className="w-4 h-4"
                      fill={localHasVoted ? "currentColor" : "none"}
                      viewBox="0 0 20 20"
                      stroke={localHasVoted ? "none" : "currentColor"}
                      strokeWidth="1.5"
                    >
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    <span>{localVoteCount}</span>
                  </button>

                  {/* Bookmark Button */}
                  <button
                    onClick={handleBookmarkToggle}
                    disabled={isBookmarking || !isLoggedIn}
                    className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      localIsBookmarked
                        ? "bg-primary text-white"
                        : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill={localIsBookmarked ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                    </svg>
                    <span>{localBookmarkCount}</span>
                  </button>
                </>
              )}
              {/* Owner Actions */}
              {isOwner && (
                <>
                  <Link
                    href={`/edit-idea/${idea._id}`}
                    className="flex items-center justify-center w-10 h-10 rounded-full bg-neutral-100 text-neutral-700 hover:bg-neutral-200 transition-colors"
                    title="Edit"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  </Link>
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    disabled={isDeleting}
                    className="flex items-center justify-center w-10 h-10 rounded-full bg-neutral-100 text-red-500 hover:bg-red-50 transition-colors"
                    title="Delete"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                  {/* Refine with AI Button */}
                  {!(idea.aiAnalysis && idea.aiAnalysis.hypothesis) && (
                    <button
                      onClick={handleRefine}
                      disabled={isRefining}
                      className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full bg-gradient-to-r from-emerald-400 to-green-600 text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isRefining ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 10V3L4 14h7v7l9-11h-7z"
                          />
                        </svg>
                      )}
                      <span>Refine with AI</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </header>

        {/* Divider */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-px bg-gradient-to-r from-transparent via-neutral-200 to-transparent" />
        </div>

        {/* Main Content */}
        <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="prose prose-lg prose-neutral max-w-none">
            <p className="text-lg sm:text-xl text-neutral-700 leading-relaxed whitespace-pre-wrap first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1">
              {idea.raw_submission}
            </p>
          </div>

          {/* AI Analysis Section */}
          {(idea.aiAnalysis || idea.aiStatus === "completed") &&
            idea.aiAnalysis && <AIAnalysisSection analysis={idea.aiAnalysis} />}

          {/* Disclaimer */}
          <div className="mt-10 pt-6 border-t border-neutral-100">
            <div className="flex items-start gap-2">
              <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0"></span>
              <p className="text-xs text-neutral-400 leading-relaxed">
                <span className="font-medium">Disclaimer:</span> Ideas on
                Sparkhive may be speculative, incomplete, or exploratory by
                design. This platform exists to surface possibility—not final
                answers.
              </p>
            </div>
          </div>
        </main>

        {/* Bottom Action Bar */}
        <div className="sticky bottom-0 bg-white/80 backdrop-blur-xl border-t border-neutral-100">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-primary text-white flex items-center justify-center text-[10px] sm:text-xs font-semibold flex-shrink-0">
                    {authorAvatar}
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-neutral-700 truncate">
                    {idea.author?.username}
                  </span>
                </div>
              </div>
              {!isOwner && (
                <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                  <button
                    onClick={handleVoteToggle}
                    disabled={isVoting || !isLoggedIn}
                    className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                      localHasVoted
                        ? "bg-primary text-white hover:bg-primary-hover"
                        : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <svg
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                      fill={localHasVoted ? "currentColor" : "none"}
                      viewBox="0 0 20 20"
                      stroke={localHasVoted ? "none" : "currentColor"}
                      strokeWidth="1.5"
                    >
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    <span className="hidden sm:inline">Worth Exploring</span>
                    <span className="ml-0.5 sm:ml-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-white/20 text-[10px] sm:text-xs">
                      {localVoteCount}
                    </span>
                  </button>

                  <button
                    onClick={handleBookmarkToggle}
                    disabled={isBookmarking || !isLoggedIn}
                    className={`flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full transition-all ${
                      localIsBookmarked
                        ? "bg-primary text-white hover:bg-primary-hover"
                        : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                    title="Bookmark"
                  >
                    <svg
                      className="w-4 h-4 sm:w-5 sm:h-5"
                      viewBox="0 0 24 24"
                      fill={localIsBookmarked ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-sm w-full text-center border border-neutral-200">
            <div className="w-14 h-14 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-5">
              <svg
                className="w-7 h-7"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-bold mb-2 text-primary">
              Delete Idea?
            </h2>
            <p className="text-neutral-600 mb-6">
              This action cannot be undone. Your idea will be permanently
              removed.
            </p>
            <div className="flex gap-3">
              <button
                className="flex-1 px-5 py-3 rounded-xl bg-neutral-100 text-primary font-semibold hover:bg-neutral-200 transition-colors"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                className="flex-1 px-5 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 transition-colors"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auth Prompt Modal */}
      <AuthPromptModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        action={authModalAction}
      />

      {/* Info Modal for Own Ideas */}
      <InfoModal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        type={infoModalType}
      />

      <Footer />
    </div>
  );
}