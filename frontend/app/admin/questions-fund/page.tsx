"use client";

import { useState, useEffect, useCallback } from "react";
import { adminAPI } from "@/lib/api/admin";
import type { Question } from "@/lib/api/questionsFund";
// import axiosInstance from "@/lib/axios";

const STATUS_TABS = [
  { key: "", label: "All" },
  { key: "submitted", label: "Submitted" },
  { key: "published", label: "Published" },
  { key: "open", label: "Open" },
  { key: "closing_soon", label: "Closing Soon" },
  { key: "closed", label: "Closed" },
  { key: "rejected", label: "Rejected" },
  { key: "archived", label: "Archived" },
];

const LIFECYCLE_OPTIONS = ["open", "closing_soon", "closed", "archived"];

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    submitted: "bg-yellow-100 text-yellow-700",
    under_review: "bg-blue-100 text-blue-700",
    published: "bg-green-100 text-green-700",
    open: "bg-emerald-100 text-emerald-700",
    closing_soon: "bg-orange-100 text-orange-700",
    closed: "bg-red-100 text-red-700",
    rejected: "bg-red-100 text-red-600",
    archived: "bg-zinc-200 text-zinc-600",
  };

  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${colors[status] || "bg-zinc-100 text-zinc-600"}`}>
      {status.replace("_", " ")}
    </span>
  );
}

export default function AdminQuestionsFundPage() {
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const fetchQuestions = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await adminAPI.getQuestionsFund({
        status: statusFilter || undefined,
        search: search || undefined,
        limit: 50,
      });
      setQuestions(result.data || []);
    } catch {
      // handled
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleApprove = async (id: string) => {
    try {
      await adminAPI.approveQuestion(id);
      fetchQuestions();
    } catch {
      // handled
    }
  };

  const handleReject = async (id: string) => {
    try {
      await adminAPI.rejectQuestion(id);
      fetchQuestions();
    } catch {
      // handled
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await adminAPI.updateQuestionStatus(id, status);
      fetchQuestions();
    } catch {
      // handled
    }
  };

  const handleToggleFeatured = async (id: string) => {
    try {
      await adminAPI.toggleQuestionFeatured(id);
      fetchQuestions();
    } catch {
      // handled
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-1">Questions Fund</h1>
        {/* <div className="flex items-center justify-between">
          <p className="text-neutral-400 text-sm">Manage sponsored questions and their lifecycle</p>
          <button 
            onClick={async () => {
              if (confirm("Are you sure you want to migrate legacy industry data to the new category system?")) {
                try {
                  const res = await axiosInstance.post("/questions-fund/migrate-categories");
                  alert(res.data.message || "Migration successful");
                } catch (err: any) {
                  alert("Migration failed: " + (err.response?.data?.message || err.message));
                }
              }
            }}
            className="px-3 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg text-xs font-bold hover:bg-blue-500/20 transition-all"
          >
            Migrate Legacy Data
          </button>
        </div> */}
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search questions..."
          className="w-full max-w-md px-4 py-2.5 bg-zinc-800/50 border border-zinc-700/50 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-green-500/30 transition-all"
        />
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-1.5 mb-6">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              statusFilter === tab.key
                ? "bg-green-500/20 text-green-400 border border-green-500/30"
                : "bg-zinc-800/50 text-neutral-400 border border-zinc-700/30 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Questions List */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-zinc-800/30 border border-zinc-700/30 rounded-xl p-5 animate-pulse">
              <div className="w-3/4 h-5 bg-zinc-700/50 rounded mb-2" />
              <div className="w-1/2 h-3 bg-zinc-700/30 rounded" />
            </div>
          ))}
        </div>
      ) : questions.length === 0 ? (
        <div className="text-center py-16 bg-zinc-800/20 rounded-xl border border-zinc-700/30">
          <p className="text-neutral-400">No questions found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q) => (
            <div key={q._id} className="bg-zinc-800/30 border border-zinc-700/30 rounded-xl p-5">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                {/* Left: Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <StatusBadge status={q.status} />
                    {q.featured && <span className="text-[10px] font-bold text-yellow-400 bg-yellow-400/10 px-1.5 py-0.5 rounded">★ FEATURED</span>}
                  </div>
                  <h3 className="text-base font-bold text-white mb-1 line-clamp-2">{q.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500">
                    <span>by {q.author?.username || "Unknown"}</span>
                    <span>·</span>
                    <span>{q.sponsorName}</span>
                    <span>·</span>
                    <span>{q.category} {q.subcategory && `> ${q.subcategory}`}</span>
                    <span>·</span>
                    <span>{q.solutionCount} hypotheses</span>
                    <span>·</span>
                    <span>{new Date(q.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <button 
                    onClick={() => setSelectedQuestion(q)}
                    className="px-3 py-1.5 bg-zinc-700/50 text-neutral-300 rounded-lg text-xs font-semibold hover:bg-zinc-700 hover:text-white transition-all"
                  >
                    Preview
                  </button>

                  {q.status === "submitted" && (
                    <>
                      <button onClick={() => handleApprove(q._id)} className="px-3 py-1.5 bg-green-500/20 text-green-400 rounded-lg text-xs font-semibold hover:bg-green-500/30 transition-all">
                        Approve
                      </button>
                      <button onClick={() => handleReject(q._id)} className="px-3 py-1.5 bg-red-500/20 text-red-400 rounded-lg text-xs font-semibold hover:bg-red-500/30 transition-all">
                        Reject
                      </button>
                    </>
                  )}

                  {["published", "open", "closing_soon", "closed"].includes(q.status) && (
                    <select
                      value={q.status}
                      onChange={(e) => handleStatusChange(q._id, e.target.value)}
                      className="px-2 py-1.5 bg-zinc-700/50 border border-zinc-600/30 rounded-lg text-xs text-white focus:outline-none focus:ring-1 focus:ring-green-500/30"
                    >
                      {LIFECYCLE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt.replace("_", " ")}</option>
                      ))}
                    </select>
                  )}

                  <button onClick={() => handleToggleFeatured(q._id)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${q.featured ? "bg-yellow-500/20 text-yellow-400" : "bg-zinc-700/30 text-neutral-400 hover:text-yellow-400"}`}>
                    {q.featured ? "Unfeature" : "Feature"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {selectedQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            {/* Header */}
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Question Preview</h2>
                <div className="flex items-center gap-2">
                  <StatusBadge status={selectedQuestion.status} />
                  <span className="text-xs text-neutral-500">by {selectedQuestion.author?.username}</span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedQuestion(null)}
                className="w-10 h-10 rounded-full bg-zinc-800 text-neutral-400 hover:text-white flex items-center justify-center transition-all"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto space-y-8">
              <section>
                <h3 className="text-xs font-bold text-green-500 uppercase tracking-widest mb-3">Sponsor Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-neutral-500 mb-1">Sponsor Name</p>
                    <p className="text-sm text-white font-semibold">{selectedQuestion.sponsorName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-500 mb-1">Category & Sub-category</p>
                    <p className="text-sm text-white font-semibold">{selectedQuestion.category} {selectedQuestion.subcategory && `> ${selectedQuestion.subcategory}`}</p>
                  </div>
                  {selectedQuestion.sponsorWebsite && (
                    <div className="col-span-2">
                      <p className="text-xs text-neutral-500 mb-1">Website</p>
                      <p className="text-sm text-blue-400 truncate">{selectedQuestion.sponsorWebsite}</p>
                    </div>
                  )}
                </div>
              </section>

              <section>
                <h3 className="text-xs font-bold text-green-500 uppercase tracking-widest mb-3">The Question</h3>
                <h4 className="text-2xl font-bold text-white mb-4 leading-tight">{selectedQuestion.title}</h4>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-neutral-500 mb-1.5">Problem Description</p>
                    <div className="text-sm text-neutral-300 leading-relaxed whitespace-pre-line bg-zinc-800/50 p-4 rounded-xl border border-zinc-700/30">
                      {selectedQuestion.problemDescription}
                    </div>
                  </div>
                  
                  {selectedQuestion.constraints && selectedQuestion.constraints.length > 0 && (
                    <div>
                      <p className="text-xs text-neutral-500 mb-2">Constraints</p>
                      <ul className="space-y-1.5">
                        {selectedQuestion.constraints.map((c, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-neutral-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0 mt-2" />
                            {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>

              <div className="grid grid-cols-2 gap-6">
                {selectedQuestion.timeHorizon && (
                  <section>
                    <h3 className="text-xs font-bold text-green-500 uppercase tracking-widest mb-2 text-white/40">Time Horizon</h3>
                    <p className="text-sm text-neutral-300 bg-zinc-800/50 p-3 rounded-lg border border-zinc-700/30">{selectedQuestion.timeHorizon}</p>
                  </section>
                )}
                <section>
                  <h3 className="text-xs font-bold text-green-500 uppercase tracking-widest mb-2 text-white/40">Closing Date</h3>
                  <p className="text-sm text-neutral-300 bg-zinc-800/50 p-3 rounded-lg border border-zinc-700/30">
                    {selectedQuestion.closingDate ? new Date(selectedQuestion.closingDate).toLocaleDateString() : 'N/A'}
                  </p>
                </section>
              </div>

              {selectedQuestion.futureApplications && (
                <section>
                  <h3 className="text-xs font-bold text-green-500 uppercase tracking-widest mb-2 text-white/40">Future Applications</h3>
                  <p className="text-sm text-neutral-300 leading-relaxed bg-zinc-800/50 p-4 rounded-xl border border-zinc-700/30">{selectedQuestion.futureApplications}</p>
                </section>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-zinc-800 bg-zinc-900/50 flex items-center justify-end gap-3 font-bold">
              <button 
                onClick={() => setSelectedQuestion(null)}
                className="px-6 py-2.5 rounded-xl text-neutral-400 hover:text-white transition-all bg-zinc-800 hover:bg-zinc-700"
              >
                Close
              </button>
              {selectedQuestion.status === "submitted" && (
                <>
                  <button 
                    onClick={() => { handleReject(selectedQuestion._id); setSelectedQuestion(null); }}
                    className="px-6 py-2.5 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                  >
                    Reject
                  </button>
                  <button 
                    onClick={() => { handleApprove(selectedQuestion._id); setSelectedQuestion(null); }}
                    className="px-6 py-2.5 rounded-xl bg-green-500 text-white hover:bg-green-600 transition-all font-bold"
                  >
                    Approve This Question
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
