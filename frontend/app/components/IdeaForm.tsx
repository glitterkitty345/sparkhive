"use client";

import { useState, useRef, useEffect } from "react";
import type React from "react";
import { getErrorMessage } from "@/lib/errors";

export const CATEGORIES = [
  "Science",
  "Technology",
  "Philosophy",
  "Future",
  "Humanities",
  "Society",
  "Art",
  "Other",
] as const;

type Values = {
  title: string;
  category: string;
  raw_submission: string;
  summary: string;
};

type Props = {
  initialValues?: Partial<Values>;
  onSubmit: (vals: Values) => Promise<void> | void;
  submitLabel?: string;
  disabled?: boolean;
};

export default function IdeaForm({
  initialValues = {},
  onSubmit,
  submitLabel = "Submit Idea",
  disabled = false,
}: Props) {
  const [title, setTitle] = useState(initialValues.title || "");
  const [category, setCategory] = useState(initialValues.category || "");
  const [rawSubmission, setRawSubmission] = useState(
    initialValues.raw_submission || "",
  );
  const [summary, setSummary] = useState(initialValues.summary || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (
        isCategoryOpen &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setIsCategoryOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isCategoryOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || disabled) return;
    setIsSubmitting(true);
    setError("");

    if (!title.trim()) {
      setError("Title is required");
      setIsSubmitting(false);
      return;
    }
    if (!category) {
      setError("Category is required");
      setIsSubmitting(false);
      return;
    }
    if (!rawSubmission.trim()) {
      setError("Idea description is required");
      setIsSubmitting(false);
      return;
    }
    if (!summary.trim()) {
      setError("Summary is required");
      setIsSubmitting(false);
      return;
    }

    try {
      await onSubmit({
        title: title.trim(),
        category,
        raw_submission: rawSubmission.trim(),
        summary: summary.trim(),
      });
    } catch (err: unknown) {
      const message = getErrorMessage(err);
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl">
          <p className="text-sm text-red-600 font-medium">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-semibold text-neutral-900 mb-2"
          >
            Title <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
            className="w-full px-5 py-3.5 bg-zinc-100 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all text-primary placeholder-neutral-400 font-medium"
            placeholder="Enter a clear, descriptive title for your idea"
            required
            disabled={isSubmitting || disabled}
          />
          <p className="mt-1.5 text-xs text-neutral-400">
            {title.length}/100 characters
          </p>
        </div>

        <div>
          <label
            htmlFor="category"
            className="block text-sm font-semibold text-neutral-900 mb-2"
          >
            Category <span className="text-red-500">*</span>
          </label>
          <div className="relative filter-dropdown" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsCategoryOpen((s) => !s)}
              className="flex items-center justify-between w-full gap-2 px-4 py-3.5 text-sm font-medium text-primary bg-white border border-neutral-300 rounded-xl hover:border-primary hover:shadow-sm transition-all"
              disabled={isSubmitting || disabled}
            >
              <span
                className={`text-left ${category ? "" : "text-neutral-400"}`}
              >
                {category || "Select a category"}
              </span>
              <svg
                className={`w-4 h-4 transition-transform ${isCategoryOpen ? "rotate-180" : ""}`}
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

            {isCategoryOpen && (
              <div className="absolute top-full left-0 mt-2 w-full bg-white border border-neutral-200 rounded-lg shadow-lg z-10 overflow-hidden">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setIsCategoryOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors ${category === cat ? "bg-primary text-white" : "text-neutral-700 hover:bg-neutral-50"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="rawSubmission"
            className="block text-sm font-semibold text-neutral-900 mb-2"
          >
            Idea Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="rawSubmission"
            value={rawSubmission}
            onChange={(e) => setRawSubmission(e.target.value)}
            rows={8}
            className="w-full px-5 py-3.5 bg-zinc-100 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all text-primary placeholder-neutral-400 font-medium resize-none"
            placeholder="Describe your idea in detail. Include the problem it solves, how it works, and why it matters."
            required
            disabled={isSubmitting || disabled}
          />
        </div>

        <div>
          <label
            htmlFor="summary"
            className="block text-sm font-semibold text-neutral-900 mb-2"
          >
            Short Summary <span className="text-red-500">*</span>
          </label>
          <textarea
            id="summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            maxLength={300}
            rows={3}
            className="w-full px-5 py-3.5 bg-zinc-100 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all text-primary placeholder-neutral-400 font-medium resize-none"
            placeholder="Write a brief summary that captures the essence of your idea (max 300 characters)"
            required
            disabled={isSubmitting || disabled}
          />
          <p className="mt-1.5 text-xs text-neutral-400">
            {summary.length}/300 characters
          </p>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={isSubmitting || disabled}
            className="w-full bg-primary text-white py-3.5 rounded-xl font-bold text-base hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="w-5 h-5 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Processing...
              </span>
            ) : (
              submitLabel
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
