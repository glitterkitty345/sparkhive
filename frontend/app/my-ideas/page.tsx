"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/hooks/useAuth";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import IdeaCard from "@/app/components/IdeaCard";
import AuroraBackground from "@/app/components/AuroraBackground";
import IdeaParticles from "@/app/components/IdeaParticles";
import ideaAPI, { type Idea } from "@/lib/api/idea";
import { useToast } from "@/app/components/Toast";
import { getErrorMessage } from "@/lib/errors";
import { NoIdeasState, ErrorState } from "@/app/components/EmptyState";
import { CardGridSkeleton } from "@/app/components/Loading";

const ITEMS_PER_PAGE = 6;

type SortOption = "newest" | "oldest" | "most-votes" | "least-votes";

export default function MyIdeasPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: isAuthLoading } = useAuth();
  const toast = useToast();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchUserIdeas = useCallback(
    async (showRetryToast = false) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      setIsLoading(true);
      setError("");

      try {
        const result = await ideaAPI.getUserIdeas();

        if (result.status === 200 && result.data) {
          setIdeas(result.data);
          if (showRetryToast) {
            toast.success("Ideas loaded successfully!");
          }
        } else {
          setError(result.message || "Failed to fetch your ideas");
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
      } finally {
        setIsLoading(false);
        setIsRetrying(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (!isAuthLoading && !isLoggedIn) {
      const next = encodeURIComponent(window.location.pathname || "/");
      router.replace(`/login?next=${next}`);
      return;
    }

    if (isLoggedIn) {
      fetchUserIdeas();
    }
  }, [isAuthLoading, isLoggedIn, router, fetchUserIdeas]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (isFilterOpen && !target.closest(".filter-dropdown")) {
        setIsFilterOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isFilterOpen]);

  const handleRetry = useCallback(() => {
    setIsRetrying(true);
    fetchUserIdeas(true);
  }, [fetchUserIdeas]);

  const sortIdeas = (ideasToSort: Idea[]): Idea[] => {
    if (!Array.isArray(ideasToSort)) return [];

    const sorted = [...ideasToSort].filter((idea) => idea && idea._id);

    switch (sortBy) {
      case "newest":
        return sorted.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
      case "oldest":
        return sorted.sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        );
      case "most-votes":
        return sorted.sort((a, b) => b.voteCount - a.voteCount);
      case "least-votes":
        return sorted.sort((a, b) => a.voteCount - b.voteCount);
      default:
        return sorted;
    }
  };

  const sortedIdeas = sortIdeas(ideas);

  const totalPages = Math.ceil(sortedIdeas.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentIdeas = sortedIdeas.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 400, behavior: "smooth" });
    }
  };

  const handleSortChange = (newSort: SortOption) => {
    setSortBy(newSort);
    setCurrentPage(1);
    setIsFilterOpen(false);
  };

  const getSortLabel = () => {
    switch (sortBy) {
      case "newest":
        return "Newest";
      case "oldest":
        return "Oldest";
      case "most-votes":
        return "Most Votes";
      case "least-votes":
        return "Least Votes";
      default:
        return "Newest";
    }
  };

  const getAuthorAvatar = (username: string) => {
    if (!username) return "?";
    const parts = username.split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return username.slice(0, 2).toUpperCase();
  };

  if (isAuthLoading || !isLoggedIn) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <section className="relative pt-24 sm:pt-28 lg:pt-32 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <AuroraBackground />
          <IdeaParticles />
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center max-w-3xl mx-auto space-y-4 sm:space-y-6">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white">
                My <span className="gradient-text">Ideas</span>
              </h1>
              <p className="text-base sm:text-lg lg:text-xl text-neutral-300 leading-relaxed">
                Manage and track your submitted ideas
              </p>
            </div>
          </div>
        </section>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <CardGridSkeleton count={6} />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section className="relative pt-24 sm:pt-28 lg:pt-32 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <AuroraBackground />
        <IdeaParticles />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-4 sm:space-y-6">
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white">
              My <span className="gradient-text">Ideas</span>
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-neutral-300 leading-relaxed">
              Manage and track your submitted ideas
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Error State */}
        {error && (
          <ErrorState
            title="Failed to load your ideas"
            description={error}
            onRetry={handleRetry}
            retryLabel={isRetrying ? "Retrying..." : "Try Again"}
          />
        )}

        {/* Empty State */}
        {!error && !isLoading && sortedIdeas.length === 0 && (
          <NoIdeasState type="my-ideas" />
        )}

        {/* Stats and Actions */}
        {!error && sortedIdeas.length > 0 && (
          <div className="mb-6 flex items-center justify-between gap-4 flex-wrap">
            {/* Left: Stats */}
            <p className="text-sm sm:text-base text-neutral-600">
              Showing{" "}
              <span className="font-bold text-primary">
                {startIndex + 1}-{Math.min(endIndex, sortedIdeas.length)}
              </span>{" "}
              of{" "}
              <span className="font-bold text-primary">
                {sortedIdeas.length}
              </span>{" "}
              {sortedIdeas.length === 1 ? "idea" : "ideas"}
            </p>

            {/* Right: Filter, Refresh and New Idea Button */}
            <div className="flex items-center gap-3">
              {/* Filter Dropdown */}
              <div className="relative filter-dropdown">
                <button
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-primary bg-white border border-neutral-300 rounded-lg hover:border-primary hover:shadow-sm transition-all"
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
                      d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
                    />
                  </svg>
                  Sort: {getSortLabel()}
                  <svg
                    className={`w-4 h-4 transition-transform ${
                      isFilterOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {isFilterOpen && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-neutral-200 rounded-lg shadow-lg z-10 overflow-hidden">
                    <button
                      onClick={() => handleSortChange("newest")}
                      className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors ${
                        sortBy === "newest"
                          ? "bg-primary text-white"
                          : "text-neutral-700 hover:bg-neutral-50"
                      }`}
                    >
                      Newest
                    </button>
                    <button
                      onClick={() => handleSortChange("oldest")}
                      className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors ${
                        sortBy === "oldest"
                          ? "bg-primary text-white"
                          : "text-neutral-700 hover:bg-neutral-50"
                      }`}
                    >
                      Oldest
                    </button>
                    <button
                      onClick={() => handleSortChange("most-votes")}
                      className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors ${
                        sortBy === "most-votes"
                          ? "bg-primary text-white"
                          : "text-neutral-700 hover:bg-neutral-50"
                      }`}
                    >
                      Most Votes
                    </button>
                    <button
                      onClick={() => handleSortChange("least-votes")}
                      className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors ${
                        sortBy === "least-votes"
                          ? "bg-primary text-white"
                          : "text-neutral-700 hover:bg-neutral-50"
                      }`}
                    >
                      Least Votes
                    </button>
                  </div>
                )}
              </div>

              {/* Refresh Icon Button */}
              <button
                onClick={() => fetchUserIdeas()}
                disabled={isLoading}
                className="flex items-center justify-center w-10 h-10 text-primary bg-white border border-neutral-300 rounded-lg hover:border-primary hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                title="Refresh ideas"
              >
                <svg
                  className={`w-5 h-5 ${isLoading ? "animate-spin" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </button>

              {/* New Idea Button */}
              <button
                onClick={() => router.push("/submit")}
                className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-white bg-primary border border-primary rounded-lg hover:bg-primary-hover hover:shadow-sm transition-all"
              >
                <svg
                  className="w-4 h-4 mr-2"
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
                New Idea
              </button>
            </div>
          </div>
        )}

        {sortedIdeas.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {currentIdeas.map((idea) => (
                <IdeaCard
                  key={idea._id}
                  id={idea._id}
                  title={idea.title}
                  description={idea.summary}
                  author={idea.author?.username || "You"}
                  authorAvatar={getAuthorAvatar(idea.author?.username || "You")}
                  authorId={idea.author?._id}
                  category={idea.category}
                  votes={idea.voteCount}
                  hasVoted={idea.hasVoted}
                  isBookmarked={idea.isBookmarked}
                  bookmarks={idea.bookmarks || 0}
                  createdAt={idea.createdAt}
                  showActions={true}
                  visibility={idea.visibility}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-2">
                {/* Previous Button */}
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>

                {/* Page Numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => goToPage(page)}
                        className={`w-10 h-10 text-sm font-medium rounded-lg transition-colors ${
                          currentPage === page
                            ? "bg-primary text-white"
                            : "text-neutral-700 bg-white border border-neutral-300 hover:bg-neutral-50"
                        }`}
                      >
                        {page}
                      </button>
                    ),
                  )}
                </div>

                {/* Next Button */}
                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>
            )}
          </>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}