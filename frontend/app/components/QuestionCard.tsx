"use client";

import Link from "next/link";
import Image from "next/image";
import type { Question } from "@/lib/api/questionsFund";

function getDaysRemaining(closingDate?: string): string {
  if (!closingDate) return "Open Ended";
  const now = new Date();
  const close = new Date(closingDate);
  const diff = Math.ceil(
    (close.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diff <= 0) return "Closed";
  if (diff === 1) return "Closes Tomorrow";
  return `Closes in ${diff} Days`;
}

export default function QuestionCard({
  question,
}: {
  question: Question;
}) {
  const timeRemaining = getDaysRemaining(question.closingDate);
  const isClosed = timeRemaining === "Closed";

  return (
    <Link
      href={`/questions-fund/${question.slug}`}
      id={`question-card-${question._id}`}
      className="group block"
    >
      <div className="relative bg-white rounded-2xl border border-border/50 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-accent/5 hover:-translate-y-1 hover:border-accent/30 h-full flex flex-col">
        {/* Featured Badge */}
        {question.featured && (
          <div className="absolute top-3 right-3 z-10">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider gradient-bg text-primary-dark">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              Featured
            </span>
          </div>
        )}

        {/* Top Section — Sponsor */}
        <div className="p-5 pb-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center flex-shrink-0 overflow-hidden border border-border/30">
            {question.sponsorLogoUrl ? (
              <Image
                src={question.sponsorLogoUrl}
                alt={question.sponsorName}
                width={40}
                height={40}
                className="object-cover w-full h-full"
              />
            ) : (
              <span className="text-sm font-bold text-primary/60">
                {question.sponsorName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-primary">
              {question.sponsorName}
            </p>
            <p className="text-[11px] text-muted-foreground">Sponsor</p>
          </div>
        </div>

        {/* Middle Section — Question & Problem */}
        <div className="px-5 pb-4 flex-1">
          <h3 className="text-lg font-bold text-primary leading-snug mb-2 group-hover:gradient-text transition-all line-clamp-3">
            {question.title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
            {question.problemDescription?.substring(0, 200)}
            {question.problemDescription?.length > 200 ? "..." : ""}
          </p>

          {/* Top Hypotheses Preview */}
          {question.topSolutions && question.topSolutions.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-bold text-primary/70 uppercase tracking-wider mb-2">
                Top Hypotheses
              </p>
              <div className="space-y-1.5">
                {question.topSolutions.slice(0, 3).map((sol, i) => (
                  <div
                    key={sol._id}
                    className="flex items-start gap-2 text-sm"
                  >
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-accent/10 text-accent text-[10px] font-bold flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-primary/80 font-medium truncate text-[13px]">
                        {sol.title}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span>{sol.author?.username}</span>
                        <span>·</span>
                        <span className="flex items-center gap-0.5">
                          <svg
                            className="w-3 h-3"
                            fill="none"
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
                          {sol.voteCount}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border/30 bg-primary/[0.02] flex items-center justify-between text-[11px] font-medium">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/5 text-primary/70">
            {question.category} {question.subcategory && `> ${question.subcategory}`}
          </span>
          <div className="flex items-center gap-3 text-muted-foreground">
            <span>{question.solutionCount} Hypotheses</span>
            <span
              className={`font-semibold ${isClosed ? "text-destructive" : "text-accent"}`}
            >
              {timeRemaining}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
