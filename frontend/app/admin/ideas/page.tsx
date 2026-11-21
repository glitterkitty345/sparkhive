"use client";

import { useState, useEffect, useCallback } from "react";
import { adminAPI, Idea } from "@/lib/api/admin";
import { useToast } from "@/app/components/Toast";
import Link from "next/link";

export default function IdeasPage() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const toast = useToast();

  const fetchIdeas = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await adminAPI.getIdeas(statusFilter);
      setIdeas(data);
    } catch (error) {
      console.error("Failed to fetch ideas:", error);
      toast.error("Failed to load ideas");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    fetchIdeas();
  }, [fetchIdeas]);

  const handleApprove = async (ideaId: string) => {
    try {
      await adminAPI.approveIdea(ideaId);
      toast.success("Idea approved and published");
      setIdeas(ideas.filter((i) => i._id !== ideaId));
    } catch (error) {
      console.error("Failed to approve idea:", error);
      toast.error("Failed to approve idea");
    }
  };

  const handleDeny = async (ideaId: string) => {
    if (!confirm("Are you sure you want to deny this idea?")) return;
    try {
      await adminAPI.denyIdea(ideaId);
      toast.success("Idea denied");
      setIdeas(ideas.filter((i) => i._id !== ideaId));
    } catch (error) {
      console.error("Failed to deny idea:", error);
      toast.error("Failed to deny idea");
    }
  };

  const handleHide = async (ideaId: string) => {
    if (!confirm("Are you sure you want to hide this idea?")) return;
    try {
      await adminAPI.hideIdea(ideaId);
      toast.success("Idea hidden");
      setIdeas(ideas.filter((i) => i._id !== ideaId));
    } catch (error) {
      console.error("Failed to hide idea:", error);
      toast.error("Failed to hide idea");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-white">Idea Moderation</h1>

        <div className="w-full sm:w-auto">
          <div className="flex w-full gap-1 overflow-x-auto rounded-lg border border-green-800/50 bg-neutral-900 p-1 sm:w-auto">
            {["pending", "approved", "hidden", "denied"].map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-all sm:px-4 ${
                  statusFilter === filter
                    ? "bg-green-700 text-white shadow-lg"
                    : "text-neutral-400 hover:bg-neutral-800 hover:text-white"
                }`}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-neutral-900 rounded-2xl border border-green-800 overflow-hidden shadow-xl">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-neutral-500">Loading ideas...</p>
          </div>
        ) : ideas.length === 0 ? (
          <div className="p-12 text-center text-neutral-500">
            <p>No ideas found matching the selected filter.</p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-green-900/30 md:hidden">
              {ideas.map((idea) => (
                <div key={idea._id} className="space-y-3 p-4">
                  <div>
                    <p className="line-clamp-2 font-medium text-neutral-200">
                      {idea.title}
                    </p>
                    <p className="line-clamp-2 text-sm text-neutral-500">
                      {idea.content}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1 text-sm text-neutral-400">
                    <span>Author: {idea.author?.username || "Unknown"}</span>
                    <span>
                      Date: {new Date(idea.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/idea/${idea._id}`}
                      target="_blank"
                      className="rounded-lg border border-green-800/50 px-3 py-1.5 text-xs font-medium text-neutral-300 transition-colors hover:bg-neutral-800"
                    >
                      View
                    </Link>

                    {(statusFilter === "pending" ||
                      statusFilter === "hidden" ||
                      statusFilter === "denied") && (
                      <button
                        onClick={() => handleApprove(idea._id)}
                        className="rounded-lg border border-green-800/50 px-3 py-1.5 text-xs font-medium text-green-400 transition-colors hover:bg-green-900/50"
                      >
                        Approve
                      </button>
                    )}

                    {statusFilter !== "denied" && (
                      <button
                        onClick={() => handleDeny(idea._id)}
                        className="rounded-lg border border-red-800/50 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-900/50"
                      >
                        Deny
                      </button>
                    )}

                    {statusFilter === "approved" && (
                      <button
                        onClick={() => handleHide(idea._id)}
                        className="rounded-lg border border-yellow-800/50 px-3 py-1.5 text-xs font-medium text-yellow-400 transition-colors hover:bg-yellow-900/50"
                      >
                        Hide
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <thead className="bg-neutral-950/50 text-neutral-400 text-sm uppercase border-b border-green-800/50">
                <tr>
                  <th className="px-6 py-4 font-semibold">Title</th>
                  <th className="px-6 py-4 font-semibold">Author</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-green-900/30">
                {ideas.map((idea) => (
                  <tr
                    key={idea._id}
                    className="hover:bg-neutral-800/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="max-w-md">
                        <p
                          className="font-medium text-neutral-200 truncate"
                          title={idea.title}
                        >
                          {idea.title}
                        </p>
                        <p className="text-sm text-neutral-500 truncate">
                          {idea.content}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-neutral-400">
                      {idea.author?.username || "Unknown"}
                    </td>
                    <td className="px-6 py-4 text-neutral-400 text-sm">
                      {new Date(idea.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/idea/${idea._id}`}
                          target="_blank"
                          className="p-1.5 text-neutral-400 hover:bg-neutral-800 rounded-lg transition-colors"
                          title="View"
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
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                        </Link>

                        {(statusFilter === "pending" ||
                          statusFilter === "hidden" ||
                          statusFilter === "denied") && (
                          <button
                            onClick={() => handleApprove(idea._id)}
                            className="p-1.5 text-green-400 hover:bg-green-900/50 rounded-lg transition-colors"
                            title="Approve & Publish"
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
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          </button>
                        )}

                        {statusFilter !== "denied" && (
                          <button
                            onClick={() => handleDeny(idea._id)}
                            className="p-1.5 text-red-400 hover:bg-red-900/50 rounded-lg transition-colors"
                            title="Deny"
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
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </button>
                        )}

                        {statusFilter === "approved" && (
                          <button
                            onClick={() => handleHide(idea._id)}
                            className="p-1.5 text-yellow-400 hover:bg-yellow-900/50 rounded-lg transition-colors"
                            title="Hide"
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
                                d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                              />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
