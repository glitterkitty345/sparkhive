"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import QuestionCard from "@/app/components/QuestionCard";
import AuroraBackground from "@/app/components/AuroraBackground";
import { questionsFundAPI } from "@/lib/api/questionsFund";
import type { Question } from "@/lib/api/questionsFund";
import IdeaParticles from "../components/IdeaParticles";
import { NoIdeasState, ErrorState } from "@/app/components/EmptyState";
import { getErrorMessage } from "@/lib/errors";
import { useAuth } from "@/app/hooks/useAuth";
import { CATEGORIES } from "@/lib/constants/categories";

const ITEMS_PER_PAGE = 6;

type SortOption =
  | "newest"
  | "oldest"
  | "most-hypotheses"
  | "least-hypotheses";

export default function QuestionsFundPage() {
  const router = useRouter();
  const { isPartner, isAdmin } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchQuestions = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setIsLoading(true);
    setError("");

    try {
      const result = await questionsFundAPI.getQuestions({ 
        limit: 100, 
        category: selectedCategory !== "All" ? selectedCategory : undefined 
      });

      if (result.status === 200 && result.data) {
        setQuestions(result.data);
      } else {
        setError(result.message || "Failed to fetch questions");
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
      setIsRetrying(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestions();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchQuestions, selectedCategory]);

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
    fetchQuestions();
  }, [fetchQuestions]);

  const sortQuestions = (questionsToSort: Question[]): Question[] => {
    if (!Array.isArray(questionsToSort)) return [];

    const sorted = [...questionsToSort].filter((question) => question && question._id);

    switch (sortBy) {
      case "newest":
        return sorted.sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime(),
        );
      case "oldest":
        return sorted.sort(
          (a, b) =>
            new Date(a.createdAt || 0).getTime() -
            new Date(b.createdAt || 0).getTime(),
        );
      case "most-hypotheses":
        return sorted.sort((a, b) => (b.solutionCount || 0) - (a.solutionCount || 0));
      case "least-hypotheses":
        return sorted.sort((a, b) => (a.solutionCount || 0) - (b.solutionCount || 0));
      default:
        return sorted;
    }
  };

  const sortedQuestions = sortQuestions(questions);

  const totalPages = Math.ceil(sortedQuestions.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentQuestions = sortedQuestions.slice(startIndex, endIndex);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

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
      case "most-hypotheses":
        return "Most Hypotheses";
      case "least-hypotheses":
        return "Least Hypotheses";
      default:
        return "Newest";
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero / Intro Section */}
      <section className="relative pt-24 sm:pt-28 lg:pt-32 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <AuroraBackground />
        <IdeaParticles />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-4 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10">
              <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                Sponsored Inquiry Space
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white">
              Questions <span className="gradient-text">Fund</span>
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-neutral-300 leading-relaxed">
              Explore sponsored open questions and contribute your perspective.
            </p>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="bg-white border-b border-border/30 sticky top-[72px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto py-4 no-scrollbar">
            <button
              onClick={() => setSelectedCategory("All")}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${
                selectedCategory === "All"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "bg-zinc-100 text-neutral-600 hover:bg-zinc-200"
              }`}
            >
              All Topics
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.label)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${
                  selectedCategory === cat.label
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "bg-zinc-100 text-neutral-600 hover:bg-zinc-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Questions Grid */}
      <section className="pt-8 sm:pt-12 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-8 bg-zinc-50">
        <div className="max-w-7xl mx-auto">
          
          {error && (
            <ErrorState
              title="Failed to load questions"
              description={error}
              onRetry={handleRetry}
              retryLabel={isRetrying ? "Retrying..." : "Try Again"}
            />
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl border border-border/30 p-5 animate-pulse"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-zinc-200" />
                    <div className="space-y-1.5">
                      <div className="w-24 h-4 bg-zinc-200 rounded" />
                      <div className="w-12 h-3 bg-zinc-100 rounded" />
                    </div>
                  </div>
                  <div className="w-full h-5 bg-zinc-200 rounded mb-2" />
                  <div className="w-3/4 h-5 bg-zinc-200 rounded mb-4" />
                  <div className="w-full h-3 bg-zinc-100 rounded mb-1" />
                  <div className="w-2/3 h-3 bg-zinc-100 rounded" />
                </div>
              ))}
            </div>
          ) : !error && sortedQuestions.length === 0 ? (
            <div className="py-8">
              <NoIdeasState type="questions-fund" onRefresh={handleRetry} />
            </div>
          ) : (
            !error && (
              <>
                <div className="mb-6 flex items-center justify-between gap-4 flex-wrap">
                  <p className="text-sm sm:text-base text-neutral-600">
                    Showing{" "}
                    <span className="font-bold text-primary">
                      {startIndex + 1}-{Math.min(endIndex, sortedQuestions.length)}
                    </span>{" "}
                    of{" "}
                    <span className="font-bold text-primary">
                      {sortedQuestions.length} questions
                    </span>
                  </p>

                  <div className="flex items-center gap-3">
                    {(isPartner || isAdmin) && (
                      <button
                        onClick={() => router.push("/questions-fund/submit")}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-primary rounded-lg hover:bg-primary-hover shadow-sm transition-all whitespace-nowrap"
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
                            strokeWidth={2.5}
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                        Submit Question
                      </button>
                    )}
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
                            onClick={() => handleSortChange("most-hypotheses")}
                            className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors ${
                              sortBy === "most-hypotheses"
                                ? "bg-primary text-white"
                                : "text-neutral-700 hover:bg-neutral-50"
                            }`}
                          >
                            Most Hypotheses
                          </button>
                          <button
                            onClick={() => handleSortChange("least-hypotheses")}
                            className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors ${
                              sortBy === "least-hypotheses"
                                ? "bg-primary text-white"
                                : "text-neutral-700 hover:bg-neutral-50"
                            }`}
                          >
                            Least Hypotheses
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={fetchQuestions}
                      disabled={isLoading}
                      className="flex items-center justify-center w-10 h-10 text-primary bg-white border border-neutral-300 rounded-lg hover:border-primary hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      title="Refresh questions"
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
                  </div>
                </div>

                {currentQuestions.length > 0 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {currentQuestions.map((question) => (
                      <QuestionCard key={question._id} question={question} />
                    ))}
                  </div>
                )}

                {totalPages > 1 && (
                  <div className="mt-12 flex items-center justify-center gap-2">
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
            )
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
