"use client";

import { AIAnalysis } from "@/lib/api/idea";

interface AIAnalysisSectionProps {
  analysis?: AIAnalysis;
}

export default function AIAnalysisSection({
  analysis,
}: AIAnalysisSectionProps) {
  const hasHypothesis = analysis?.hypothesis;

  return (
    <section className="mt-10 pt-8 border-t border-neutral-200">
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center text-white">
          <svg
            className="w-3.5 h-3.5"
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
        </div>
        <h2 className="text-lg sm:text-xl font-semibold text-neutral-800">
          Refined Hypothesis
        </h2>
      </div>

      {/* Refined Hypothesis Content */}
      {hasHypothesis ? (
        <div className="text-lg sm:text-xl text-neutral-700 leading-relaxed">
          <p>{analysis.hypothesis}</p>
          <span className="text-xs text-neutral-400 mt-3 inline-block">
            (AI-generated)
          </span>
        </div>
      ) : (
        <p className="text-lg sm:text-xl text-neutral-400 italic leading-relaxed">
          AI refinement has not yet been generated for this idea.
        </p>
      )}
    </section>
  );
}
