"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/app/hooks/useAuth";
import AuthPromptModal from "@/app/components/AuthPromptModal";
import InfoModal from "@/app/components/InfoModal";

interface IdeaCardProps {
  id: string;
  title: string;
  description: string;
  author: string;
  authorAvatar: string;
  category: string;
  votes: number;
  bookmarks?: number;
  hasVoted?: boolean;
  isBookmarked?: boolean;
  createdAt: string;
  showActions?: boolean;
  onBookmarkToggle?: (ideaId: string, isBookmarked: boolean) => void;
  authorId?: string;
  visibility?: "pending" | "approved" | "denied" | "hidden";
}

export default function IdeaCard({
  id,
  title,
  description,
  author,
  authorAvatar,
  category,
  votes,
  bookmarks = 0,
  hasVoted = false,
  isBookmarked = false,
  createdAt,
  showActions = true,
  onBookmarkToggle,
  authorId,
  visibility,
}: IdeaCardProps) {
  const { isLoggedIn, user } = useAuth();
  const cardRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalAction, setAuthModalAction] = useState<"vote" | "bookmark">(
    "vote",
  );
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoModalType, setInfoModalType] = useState<
    "own-vote" | "own-bookmark"
  >("own-vote");

  const isOwnIdea = user?.id === authorId;
  showActions = isOwnIdea ? false : showActions;
  const [localVotes, setLocalVotes] = useState(votes);
  const [localHasVoted, setLocalHasVoted] = useState(hasVoted);
  const [localIsBookmarked, setLocalIsBookmarked] = useState(isBookmarked);
  const [localBookmarks, setLocalBookmarks] = useState(bookmarks);
  const [isVoting, setIsVoting] = useState(false);
  const [isBookmarking, setIsBookmarking] = useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) {
      const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
      if (diffInHours === 0) {
        const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
        return diffInMinutes <= 1 ? "Just now" : `${diffInMinutes}m ago`;
      }
      return `${diffInHours}h ago`;
    } else if (diffInDays === 1) {
      return "Yesterday";
    } else if (diffInDays < 7) {
      return `${diffInDays}d ago`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
      });
    }
  };

  const handleVoteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isLoggedIn) {
      setAuthModalAction("vote");
      setAuthModalOpen(true);
      return;
    }

    if (isOwnIdea) {
      setInfoModalType("own-vote");
      setInfoModalOpen(true);
      return;
    }

    if (isVoting) return;

    const previousVotes = localVotes;
    const previousHasVoted = localHasVoted;

    setIsVoting(true);
    setLocalHasVoted(!localHasVoted);
    setLocalVotes((prev) => (localHasVoted ? Math.max(0, prev - 1) : prev + 1));

    try {
      const ideaAPI = (await import("../../lib/api/idea")).default;
      const result = await ideaAPI.toggleVote(id);

      if (result.status === 200 && result.data) {
        if (result.data.voted) {
          setLocalVotes((prev) => (previousHasVoted ? prev : prev));
          setLocalHasVoted(true);
        } else {
          setLocalVotes((prev) => (!previousHasVoted ? prev : prev));
          setLocalHasVoted(false);
        }
      } else {
        setLocalVotes(previousVotes);
        setLocalHasVoted(previousHasVoted);
      }
    } catch (error) {
      setLocalVotes(previousVotes);
      setLocalHasVoted(previousHasVoted);
      console.error("Error toggling vote:", error);
    } finally {
      setIsVoting(false);
    }
  };

  const handleBookmarkClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isLoggedIn) {
      setAuthModalAction("bookmark");
      setAuthModalOpen(true);
      return;
    }

    if (isOwnIdea) {
      setInfoModalType("own-bookmark");
      setInfoModalOpen(true);
      return;
    }

    if (isBookmarking) return;

    const previousBookmarks = localBookmarks;
    const previousIsBookmarked = localIsBookmarked;

    setIsBookmarking(true);
    setLocalIsBookmarked(!localIsBookmarked);
    setLocalBookmarks((prev) =>
      localIsBookmarked ? Math.max(0, prev - 1) : prev + 1,
    );

    try {
      const ideaAPI = (await import("../../lib/api/idea")).default;
      const result = await ideaAPI.toggleBookmark(id);

      if (result.status === 200 && result.data) {
        if (result.data.bookmarked) {
          setLocalIsBookmarked(true);
        } else {
          setLocalIsBookmarked(false);
        }

        if (onBookmarkToggle) {
          onBookmarkToggle(id, result.data.bookmarked);
        }
      } else {
        setLocalBookmarks(previousBookmarks);
        setLocalIsBookmarked(previousIsBookmarked);
      }
    } catch (error) {
      setLocalBookmarks(previousBookmarks);
      setLocalIsBookmarked(previousIsBookmarked);
      console.error("Error toggling bookmark:", error);
    } finally {
      setIsBookmarking(false);
    }
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      {
        threshold: 0.2,
        rootMargin: "50px",
      },
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const pathname = usePathname() || "/";

  const deriveFromKey = (path: string) => {
    if (path.startsWith("/my-ideas")) return "my-ideas";
    if (path.startsWith("/discover")) return "discover";
    if (path === "/") return "home";
    return "discover";
  };

  const fromKey = deriveFromKey(pathname);

  const getStatusBadge = () => {
    if (!visibility) return null;

    switch (visibility) {
      case "pending":
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded-md bg-yellow-100 text-yellow-800 border border-yellow-200">
            Pending Approval
          </span>
        );
      case "denied":
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded-md bg-red-100 text-red-800 border border-red-200">
            Denied
          </span>
        );
      case "hidden":
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded-md bg-gray-100 text-gray-800 border border-gray-200">
            Hidden
          </span>
        );
      case "approved":
        return (
          <span className="px-2 py-0.5 text-xs font-semibold rounded-md bg-green-100 text-green-800 border border-green-200">
            Live
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <>
      {/* Auth Prompt Modal */}
      <AuthPromptModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        action={authModalAction}
        currentPath={pathname}
      />

      {/* Info Modal for own idea actions */}
      <InfoModal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        type={infoModalType}
      />

      <Link href={`/idea/${id}?from=${encodeURIComponent(fromKey)}`}>
        <div
          ref={cardRef}
          className={`group h-[340px] bg-white rounded-lg border border-neutral-200 overflow-hidden hover:shadow-2xl hover:border-primary hover:-translate-y-2 hover:scale-[1.02] active:scale-[0.98] active:shadow-lg transition-all duration-500 cursor-pointer flex flex-col ${
            isVisible
              ? "md:opacity-100 opacity-100 translate-y-0 shadow-lg border-neutral-300"
              : "opacity-0 translate-y-4"
          }`}
        >
          {/* Header with green accent line - visible on hover */}
          <div
            className={`h-1 bg-gradient-to-r from-primary via-green-500 to-emerald-400 transform transition-transform origin-left duration-500 ${
              isVisible ? "scale-x-100" : "scale-x-0"
            } md:scale-x-0 md:group-hover:scale-x-100 group-active:scale-x-100`}
          />

          <div className="p-4 sm:p-6 flex flex-col flex-1 relative">
            {/* Category Badge & Status Badge */}
            <div className="mb-3 sm:mb-4 flex items-center justify-between flex-wrap gap-2">
              <span className="px-2.5 sm:px-3 py-1 text-xs font-medium bg-[#e6f8d8] text-[#3fa23f] border-0 rounded-md shadow-sm">
                {category}
              </span>
              {getStatusBadge()}
            </div>

            {/* Title */}
            <h3 className="text-base sm:text-xl font-bold text-primary mb-2 group-hover:underline transition-all line-clamp-2 leading-snug overflow-hidden text-ellipsis">
              {title}
            </h3>

            {/* Description */}
            <p className="text-neutral-600 text-sm sm:text-base mb-3 sm:mb-4 line-clamp-3 leading-relaxed flex-1 overflow-hidden text-ellipsis">
              {description}
            </p>

            {/* Footer: Author & Actions */}
            <div
              className="mt-auto pt-3 sm:pt-4 border-t border-neutral-100 flex items-center justify-between gap-4"
              style={{ minHeight: "56px" }}
            >
              {/* Author */}
              <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary flex items-center justify-center text-white font-semibold text-xs sm:text-sm flex-shrink-0">
                  {authorAvatar}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-medium text-primary truncate">
                    {author}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {formatDate(createdAt)}
                  </p>
                </div>
              </div>

              {/* Actions (Vote & Bookmark) */}
              {showActions && (
                <div className="flex items-center gap-3 text-xs sm:text-sm text-neutral-500 flex-shrink-0">
                  {/* Vote/Like Button */}
                  <button
                    onClick={handleVoteClick}
                    disabled={isVoting}
                    className={`flex items-center gap-1 transition-colors cursor-pointer ${
                      localHasVoted ? "text-primary" : "hover:text-primary"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                    aria-label="Vote for this idea"
                  >
                    <svg
                      className="w-4 h-4"
                      fill={localHasVoted ? "currentColor" : "none"}
                      viewBox="0 0 20 20"
                      stroke={localHasVoted ? "none" : "currentColor"}
                      strokeWidth="1.5"
                    >
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    <span className="font-medium">{localVotes}</span>
                  </button>
                  {/* Bookmark Button */}
                  <button
                    onClick={handleBookmarkClick}
                    disabled={isBookmarking}
                    className={`flex items-center gap-1 transition-colors cursor-pointer ${
                      localIsBookmarked
                        ? "text-primary"
                        : "hover:text-primary text-neutral-500"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                    aria-label="Bookmark this idea"
                    aria-pressed={localIsBookmarked}
                  >
                    {localIsBookmarked ? (
                      <svg
                        className="w-4 h-4"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden
                      >
                        <path d="M6 2a2 2 0 00-2 2v17l8-4 8 4V4a2 2 0 00-2-2H6z" />
                      </svg>
                    ) : (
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
                          d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                        />
                      </svg>
                    )}
                    <span className="font-medium">{localBookmarks}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
    </>
  );
}
