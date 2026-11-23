"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import SolutionCard from "@/app/components/SolutionCard";
import SubmitHypothesisModal from "@/app/components/SubmitHypothesisModal";
import AuthPromptModal from "@/app/components/AuthPromptModal";
import BackButton from "@/app/components/BackButton";
import { questionsFundAPI } from "@/lib/api/questionsFund";
import {
  isQuestionClosed,
  type Question,
  type Solution,
  type CreateSolutionData,
} from "@/lib/api/questionsFund";
import { useAuth } from "@/app/hooks/useAuth";
import { useToast } from "@/app/components/Toast";
import { getErrorMessage } from "@/lib/errors";

function getDaysRemaining(closingDate?: string): string {
  if (!closingDate) return "Open Ended";
  const now = new Date();
  const close = new Date(closingDate);
  const diff = Math.ceil((close.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diff <= 0) return "Closed";
  if (diff === 1) return "Closes Tomorrow";
  return `Closes in ${diff} Days`;
}

export default function QuestionDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { user, isLoggedIn } = useAuth();
  const toast = useToast();

  const [question, setQuestion] = useState<Question | null>(null);
  const [solutions, setSolutions] = useState<Solution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSolutionsLoading, setIsSolutionsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<"top" | "newest">("top");
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    if (!slug) return;
    const fetchQuestion = async () => {
      try {
        const result = await questionsFundAPI.getQuestionBySlug(slug);
        setQuestion(result.data);
      } catch {
        // handled by interceptor
      } finally {
        setIsLoading(false);
      }
    };
    fetchQuestion();
  }, [slug]);

  const fetchSolutions = useCallback(async (page: number = 1) => {
    if (!slug) return;
    setIsSolutionsLoading(true);
    try {
      const result = await questionsFundAPI.getSolutions(slug, { 
        sort: sortBy,
        page,
        limit: ITEMS_PER_PAGE
      });
      setSolutions(result.data || []);
      setTotalPages(result.pagination?.pages || 1);
      setCurrentPage(page);
    } catch {
      // handled
    } finally {
      setIsSolutionsLoading(false);
    }
  }, [slug, sortBy]);

  useEffect(() => {
    fetchSolutions(1);
  }, [fetchSolutions]);

  const handlePageChange = (page: number) => {
    fetchSolutions(page);
    const element = document.getElementById("solutions-stream");
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSubmitHypothesis = async (data: CreateSolutionData) => {
    if (isClosed) {
      toast.error("This question is closed and no longer accepting hypotheses.");
      return;
    }

    setIsSubmitting(true);
    try {
      await questionsFundAPI.submitSolution(slug, data);
      setQuestion((prev) => 
        prev ? { ...prev, isSolutionSubmitted: true, solutionCount: (prev.solutionCount || 0) + 1 } : prev
      );
      toast.success("Hypothesis submitted successfully!");
      setShowSubmitModal(false);
      fetchSolutions(1);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitClick = () => {
    if (isClosed) {
      toast.error("This question is closed and no longer accepting hypotheses.");
      return;
    }

    if (!isLoggedIn) {
      setShowAuthModal(true);
      return;
    }
    setShowSubmitModal(true);
  };

  const isQuestionAuthor = isLoggedIn && user?.id === question?.author?._id;
  const isSubmitted = !!question?.isSolutionSubmitted;
  const status = String(question?.status || "").toLowerCase();
  const isClosed = isQuestionClosed(question);
  const isAcceptingStatus = ["published", "open", "closing_soon"].includes(
    status,
  );
  const canSubmit = isAcceptingStatus && !isClosed && !isQuestionAuthor && !isSubmitted;
  const showSubmitAction = !isQuestionAuthor;
  const timeRemaining = getDaysRemaining(question?.closingDate);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="pt-32 pb-20 px-4 max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="w-48 h-6 bg-zinc-200 rounded" />
            <div className="w-full h-8 bg-zinc-200 rounded" />
            <div className="w-3/4 h-8 bg-zinc-200 rounded" />
            <div className="w-full h-40 bg-zinc-100 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="pt-32 pb-20 px-4 text-center">
          <h2 className="text-2xl font-bold text-primary mb-2">Question Not Found</h2>
          <p className="text-muted-foreground">This question may have been removed or is not yet published.</p>
        </div>
      </div>
    );
  }

  // Get top solutions for leaderboard
  const topSolutions = [...solutions].sort((a, b) => b.voteCount - a.voteCount).slice(0, 5);

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <AuthPromptModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} action="submit a hypothesis" currentPath={`/questions-fund/${slug}`} />
      <SubmitHypothesisModal isOpen={showSubmitModal} onClose={() => setShowSubmitModal(false)} onSubmit={handleSubmitHypothesis} isSubmitting={isSubmitting} />

      {/* Section 1 — Sponsor Header */}
      <section className="relative pt-28 sm:pt-36 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 bg-primary overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/50" />
        <div className="absolute top-1/4 right-0 w-[300px] h-[300px] bg-emerald-700/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10">
          <BackButton />

          {/* Sponsor Info */}
          <div className="flex items-center gap-3 mb-6 mt-4">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0 overflow-hidden border border-white/20">
              {question.sponsorLogoUrl ? (
                <Image src={question.sponsorLogoUrl} alt={question.sponsorName} width={48} height={48} className="object-cover w-full h-full" />
              ) : (
                <span className="text-lg font-bold text-white/60">{question.sponsorName.charAt(0)}</span>
              )}
            </div>
            <div>
              <p className="text-base font-semibold text-white">{question.sponsorName}</p>
              <p className="text-sm text-neutral-400">{question.category} {question.subcategory && `> ${question.subcategory}`}</p>
            </div>
          </div>

          {/* Question Title */}
          <div className="mb-4">
            <p className="text-xs font-bold text-accent uppercase tracking-widest mb-2">THE QUESTION</p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight tracking-tight">{question.title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-white/70">
              <div className="w-1.5 h-1.5 rounded-full bg-accent" />
              Sponsored through The Questions Fund
            </span>
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${!isClosed ? "bg-accent/10 text-accent" : "bg-red-500/10 text-red-400"}`}>
              {timeRemaining}
            </span>
            <span className="text-xs text-neutral-400">{question.solutionCount} Hypotheses Submitted</span>
          </div>
        </div>
      </section>

      {/* Section 2 — Problem Context */}
      <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 bg-zinc-50 border-b border-border/30">
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h2 className="text-lg font-bold text-primary mb-3">Problem Context</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{question.problemDescription}</p>
          </div>

          <div className="space-y-6">
            {/* Constraints */}
            {question.constraints && question.constraints.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-primary mb-2">Constraints</h3>
                <ul className="space-y-1.5">
                  {question.constraints.map((c, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent/50 flex-shrink-0 mt-1.5" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Time Horizon */}
            {question.timeHorizon && (
              <div>
                <h3 className="text-sm font-bold text-primary mb-1">Time Horizon</h3>
                <p className="text-sm text-muted-foreground">{question.timeHorizon}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 3 — Future Applications */}
      {question.futureApplications && (
        <section className="py-8 px-4 sm:px-6 lg:px-8 bg-white border-b border-border/30">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-lg font-bold text-primary mb-3">Future Applications</h2>
            <p className="text-muted-foreground leading-relaxed">{question.futureApplications}</p>
          </div>
        </section>
      )}

      {/* Section 4 — Top Solutions Leaderboard */}
      {topSolutions.length > 0 && (
        <section className="py-10 px-4 sm:px-6 lg:px-8 bg-primary">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-xl font-bold text-white mb-6">Top Community Hypotheses</h2>
            <div className="space-y-3">
              {topSolutions.map((sol, i) => (
                <div key={sol._id} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full gradient-bg text-primary-dark text-sm font-bold flex items-center justify-center">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm">{sol.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-neutral-400">
                      <span>{sol.author?.username || "Anonymous"}</span>
                      <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" /></svg>
                        {sol.voteCount} votes
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 5 — Community Solutions Stream */}
      <section id="solutions-stream" className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 bg-zinc-50">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-xl font-bold text-primary">Community Hypotheses</h2>

            <div className="flex items-center gap-2">
              {/* Sort Tabs */}
              <div className="flex items-center bg-white rounded-lg border border-border/30 p-0.5">
                {(["top", "newest"] as const).map((s) => (
                  <button key={s} onClick={() => setSortBy(s)} className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${sortBy === s ? "bg-primary text-white" : "text-muted-foreground hover:text-primary"}`}>
                    {s === "top" ? "Top Voted" : "Newest"}
                  </button>
                ))}
              </div>

              {/* Submit Button */}
              {showSubmitAction && (
                <button
                  onClick={handleSubmitClick}
                  disabled={!canSubmit}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    canSubmit
                      ? "bg-primary text-white hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98]"
                      : "bg-zinc-200 text-zinc-500 cursor-not-allowed"
                  }`}
                  title={
                    isClosed
                      ? "This question is closed and no longer accepting hypotheses"
                      : isSubmitted
                      ? "You have already submitted a hypothesis for this question"
                      : undefined
                  }
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  {isClosed ? "Submissions Closed" : isSubmitted ? "Hypothesis Submitted" : "Submit Hypothesis"}
                </button>
              )}
            </div>
          </div>

          {isSolutionsLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl border border-border/30 p-5 animate-pulse">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-zinc-200" />
                    <div className="w-24 h-4 bg-zinc-200 rounded" />
                  </div>
                  <div className="w-3/4 h-5 bg-zinc-200 rounded mb-2" />
                  <div className="w-full h-3 bg-zinc-100 rounded mb-1" />
                  <div className="w-2/3 h-3 bg-zinc-100 rounded" />
                </div>
              ))}
            </div>
          ) : solutions.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-border/30">
              <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-primary/5 flex items-center justify-center">
                <svg className="w-7 h-7 text-primary/30" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-primary mb-1">No Hypotheses Yet</h3>
              <p className="text-sm text-muted-foreground mb-4">Be the first to contribute your thinking</p>
              {showSubmitAction && (
                <button
                  onClick={handleSubmitClick}
                  disabled={!canSubmit}
                  className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
                    canSubmit
                      ? "bg-primary text-white hover:bg-primary-hover"
                      : "bg-zinc-200 text-zinc-500 cursor-not-allowed"
                  }`}
                  title={
                    isClosed
                      ? "This question is closed and no longer accepting hypotheses"
                      : undefined
                  }
                >
                  {isClosed ? "Submissions Closed" : isSubmitted ? "Hypothesis Submitted" : "Submit the First Hypothesis"}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-4">
                {solutions.map((solution) => (
                  <SolutionCard key={solution._id} solution={solution} onVoteChange={() => fetchSolutions(currentPage)} onAuthRequired={() => setShowAuthModal(true)} isQuestionAuthor={isQuestionAuthor} />
                ))}
              </div>

              {/* Pagination UI */}
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-10 h-10 text-sm font-medium rounded-lg transition-colors ${
                          currentPage === page
                            ? "bg-primary text-white"
                            : "text-neutral-700 bg-white border border-neutral-300 hover:bg-neutral-50"
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Section 6 — Lifecycle Info */}
      <section className="py-6 px-4 sm:px-6 lg:px-8 bg-white border-t border-border/30">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm text-muted-foreground">
            {question.closingDate
              ? `This question closes on ${new Date(question.closingDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}.`
              : "This question has no closing date — it remains open for ongoing exploration."}
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
