"use client";

import { useState } from "react";
import type { CreateSolutionData } from "@/lib/api/questionsFund";

export default function SubmitHypothesisModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateSolutionData) => void;
  isSubmitting: boolean;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [reasoning, setReasoning] = useState("");
  const [references, setReferences] = useState("");
  const [domain, setDomain] = useState("");
  const [anonymous, setAnonymous] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title: title.trim(),
      body: body.trim(),
      reasoning: reasoning.trim() || undefined,
      references: references.trim() || undefined,
      domain: domain.trim() || undefined,
      anonymous,
    });
  };

  const resetForm = () => {
    setTitle("");
    setBody("");
    setReasoning("");
    setReferences("");
    setDomain("");
    setAnonymous(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-overlay/60 backdrop-blur-sm"
        onClick={() => {
          if (!isSubmitting) {
            resetForm();
            onClose();
          }
        }}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-border/30 px-6 py-4 rounded-t-2xl z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-primary">
                Submit a Hypothesis
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Share your thinking on this question
              </p>
            </div>
            <button
              onClick={() => {
                if (!isSubmitting) {
                  resetForm();
                  onClose();
                }
              }}
              className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center hover:bg-zinc-200 transition-colors"
            >
              <svg
                className="w-4 h-4 text-primary"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-primary mb-2">
              Hypothesis Title <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Supply chain fragmentation prevents circular logistics"
              required
              maxLength={200}
              disabled={isSubmitting}
              className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary placeholder-neutral-400 font-medium disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-primary mb-2">
              Hypothesis Description <span className="text-destructive">*</span>
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Describe your hypothesis in detail..."
              required
              rows={5}
              disabled={isSubmitting}
              className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary placeholder-neutral-400 resize-none disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-primary mb-2">
              Supporting Reasoning{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </label>
            <textarea
              value={reasoning}
              onChange={(e) => setReasoning(e.target.value)}
              placeholder="What evidence or logic supports this hypothesis?"
              rows={3}
              disabled={isSubmitting}
              className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary placeholder-neutral-400 resize-none disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-primary mb-2">
              References{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </label>
            <textarea
              value={references}
              onChange={(e) => setReferences(e.target.value)}
              placeholder="Include any references, links, or citations..."
              rows={2}
              disabled={isSubmitting}
              className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary placeholder-neutral-400 resize-none disabled:opacity-50"
            />
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-primary mb-2">
                Domain{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </label>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="e.g. Economics, Biology"
                disabled={isSubmitting}
                className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary placeholder-neutral-400 disabled:opacity-50"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
            <input
              type="checkbox"
              id="anonymous"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              disabled={isSubmitting}
              className="w-4 h-4 accent-accent"
            />
            <label
              htmlFor="anonymous"
              className="text-sm text-primary font-medium cursor-pointer"
            >
              Submit anonymously
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !title.trim() || !body.trim()}
            className="w-full bg-primary text-white py-3.5 rounded-xl font-bold text-base hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
          >
            {isSubmitting ? "Submitting..." : "Submit Hypothesis"}
          </button>
        </form>
      </div>
    </div>
  );
}
