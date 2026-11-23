"use client";

import { useState } from "react";
import type { Solution } from "@/lib/api/questionsFund";
import { questionsFundAPI } from "@/lib/api/questionsFund";
import { useAuth } from "@/app/hooks/useAuth";

export default function SolutionCard({
  solution,
  onVoteChange,
  onAuthRequired,
  isQuestionAuthor = false,
}: {
  solution: Solution;
  onVoteChange?: () => void;
  onAuthRequired?: () => void;
  isQuestionAuthor?: boolean;
}) {
  const { isLoggedIn } = useAuth();
  const [isVoting, setIsVoting] = useState(false);
  const [localVoted, setLocalVoted] = useState(solution.hasVoted);
  const [localVoteCount, setLocalVoteCount] = useState(solution.voteCount);

  const handleVote = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      onAuthRequired?.();
      return;
    }
    if (isVoting || isQuestionAuthor) return;
    setIsVoting(true);

    try {
      const result = await questionsFundAPI.voteSolution(solution._id);
      setLocalVoted(result.data.voted);
      setLocalVoteCount((prev) => (result.data.voted ? prev + 1 : prev - 1));
      onVoteChange?.();
    } catch {
      // Error handled by axios interceptor
    } finally {
      setIsVoting(false);
    }
  };

  const formattedDate = new Date(solution.createdAt).toLocaleDateString(
    "en-US",
    { month: "short", day: "numeric", year: "numeric" }
  );

  return (
    <div
      id={`solution-card-${solution._id}`}
      className={`bg-white rounded-xl border transition-all duration-200 hover:shadow-md ${
        solution.pinned
          ? "border-accent/40 ring-1 ring-accent/10"
          : "border-border/50"
      }`}
    >
      <div className="p-5">
        {/* Pinned Badge */}
        {solution.pinned && (
          <div className="mb-3">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-accent/10 text-accent">
              <svg
                className="w-3 h-3"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              Featured Hypothesis
            </span>
          </div>
        )}

        {/* Author */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-primary/60">
              {solution.author?.username?.charAt(0)?.toUpperCase() || "A"}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-primary">
              {solution.author?.username || "Anonymous Contributor"}
            </p>
            {solution.domain && (
              <p className="text-[11px] text-muted-foreground">
                {solution.domain}
              </p>
            )}
          </div>
        </div>

        {/* Hypothesis Content */}
        <h4 className="text-base font-bold text-primary mb-2">
          {solution.title}
        </h4>
        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
          {solution.body}
        </p>

        {/* Reasoning (if present) */}
        {solution.reasoning && (
          <div className="mt-3 p-3 bg-primary/[0.02] rounded-lg border border-border/30">
            <p className="text-xs font-semibold text-primary/60 uppercase tracking-wider mb-1">
              Reasoning
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {solution.reasoning}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/30">
          <button
            onClick={handleVote}
            disabled={isVoting || isQuestionAuthor}
            title={isQuestionAuthor ? "You cannot vote on hypotheses for your own question" : ""}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
              localVoted
                ? "bg-accent/10 text-accent border border-accent/30"
                : "bg-primary/5 text-primary/60 border border-transparent hover:bg-accent/10 hover:text-accent"
            } disabled:opacity-50 ${isQuestionAuthor ? "cursor-not-allowed" : ""}`}
          >
            <svg
              className="w-4 h-4"
              fill={localVoted ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 15l7-7 7 7"
              />
            </svg>
            {localVoteCount}
          </button>
          <span className="text-[11px] text-muted-foreground">
            {formattedDate}
          </span>
        </div>
      </div>
    </div>
  );
}
