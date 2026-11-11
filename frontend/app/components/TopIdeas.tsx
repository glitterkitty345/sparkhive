"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import ideaAPI, { Idea } from "../../lib/api/idea";
import { logError } from "../../lib/errors";

export default function TopIdeas() {
  const [data, setData] = useState<Idea[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const autoSlideTimerRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);

  useEffect(() => {
    let isMounted = true;

    const fetchTopIdeas = async () => {
      try {
        const res = await ideaAPI.getTopIdeas();
        if (isMounted) {
          const ideas = Array.isArray(res?.data) ? res.data : [];
          setData(ideas);
          setError(null);
        }
      } catch (err) {
        logError(err, "TopIdeas.fetchTopIdeas");
        if (isMounted) {
          setData([]);
          setError("Failed to load top ideas");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchTopIdeas();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!data?.length) return;

    const startAutoSlide = () => {
      autoSlideTimerRef.current = setInterval(() => {
        setDirection(1);
        setCurrentIndex((prev) => (prev + 1) % data.length);
      }, 5000);
    };

    startAutoSlide();

    return () => {
      if (autoSlideTimerRef.current) {
        clearInterval(autoSlideTimerRef.current);
      }
    };
  }, [data?.length]);

  const resetAutoSlide = () => {
    if (autoSlideTimerRef.current) {
      clearInterval(autoSlideTimerRef.current);
    }
    if (data?.length) {
      autoSlideTimerRef.current = setInterval(() => {
        setDirection(1);
        setCurrentIndex((prev) => (prev + 1) % data.length);
      }, 5000);
    }
  };

  const handleNext = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % (data?.length || 1));
    resetAutoSlide();
  };

  const handlePrev = () => {
    setDirection(-1);
    setCurrentIndex(
      (prev) => (prev - 1 + (data?.length || 1)) % (data?.length || 1),
    );
    resetAutoSlide();
  };

  const handleDotClick = (index: number) => {
    setDirection(index > currentIndex ? 1 : -1);
    setCurrentIndex(index);
    resetAutoSlide();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!data?.length) return;

    const swipeThreshold = 50;
    const diff = touchStartX.current - touchEndX.current;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }

    touchStartX.current = 0;
    touchEndX.current = 0;
  };

  const currentIdea = data?.[currentIndex];

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Title */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-primary mb-3">
            Ideas From The Sparkhive
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-neutral-600 max-w-2xl mx-auto">
            These Ideas Are Being Actively Questioned, Refined, and Explored
          </p>
        </div>

        {/* Carousel Container */}
        <div className="relative max-w-4xl mx-auto">
          {/* Loading Skeleton */}
          {isLoading && (
            <div className="relative h-[420px] lg:h-[450px]">
              <div className="bg-gradient-to-br from-neutral-100 to-neutral-50 rounded-3xl p-8 lg:p-12 h-full border border-neutral-200 shadow-xl animate-pulse">
                <div className="flex flex-col h-full">
                  {/* Category Skeleton */}
                  <div className="h-6 w-24 bg-neutral-200 rounded-full mb-6"></div>

                  {/* Title Skeleton */}
                  <div className="space-y-3 mb-4">
                    <div className="h-8 bg-neutral-200 rounded w-3/4"></div>
                    <div className="h-8 bg-neutral-200 rounded w-1/2"></div>
                  </div>

                  {/* Summary Skeleton */}
                  <div className="space-y-2 mb-6">
                    <div className="h-4 bg-neutral-200 rounded"></div>
                    <div className="h-4 bg-neutral-200 rounded"></div>
                    <div className="h-4 bg-neutral-200 rounded w-5/6"></div>
                  </div>

                  <div className="flex-1"></div>

                  {/* Bottom Section Skeleton */}
                  <div className="flex items-center justify-between pt-6 border-t border-neutral-200">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-neutral-200 rounded-full"></div>
                      <div className="h-4 w-24 bg-neutral-200 rounded"></div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-20 bg-neutral-200 rounded-full"></div>
                      <div className="h-10 w-20 bg-neutral-200 rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error State */}
          {!isLoading && error && (
            <div className="relative h-[420px] lg:h-[450px] flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-red-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                </div>
                <p className="text-neutral-600 mb-4">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 text-sm font-medium text-primary hover:text-primary-dark underline"
                >
                  Try again
                </button>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && (!data || data.length === 0) && (
            <div className="relative h-[420px] lg:h-[450px] flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-neutral-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-neutral-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                    />
                  </svg>
                </div>
                <p className="text-neutral-600 mb-4">
                  No ideas yet. Be the first to share!
                </p>
                <Link
                  href="/submit"
                  className="inline-flex items-center px-6 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover transition-colors"
                >
                  Submit an Idea
                </Link>
              </div>
            </div>
          )}
          {/* Navigation Arrows - Desktop only */}
          {!isLoading && !error && data && data.length > 0 && (
            <>
              <button
                onClick={handlePrev}
                className="hidden lg:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 sm:-translate-x-16 w-14 h-14 bg-primary text-white rounded-full shadow-2xl items-center justify-center hover:bg-primary-hover hover:scale-110 active:scale-95 transition-all duration-300 ease-out z-10 group"
                aria-label="Previous idea"
              >
                <svg
                  className="w-7 h-7 group-hover:-translate-x-0.5 transition-transform duration-300 ease-out"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>

              <button
                onClick={handleNext}
                className="hidden lg:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 sm:translate-x-16 w-14 h-14 bg-primary text-white rounded-full shadow-2xl items-center justify-center hover:bg-primary-hover hover:scale-110 active:scale-95 transition-all duration-300 ease-out z-10 group"
                aria-label="Next idea"
              >
                <svg
                  className="w-7 h-7 group-hover:translate-x-0.5 transition-transform duration-300 ease-out"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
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
            </>
          )}

          {/* Card Area */}
          {!isLoading && !error && data && data.length > 0 && currentIdea && (
            <div
              className="relative h-[420px] lg:h-[450px] overflow-hidden touch-pan-y"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <AnimatePresence initial={false} custom={direction}>
                <TopIdeaCard
                  key={currentIdea._id}
                  idea={currentIdea}
                  index={currentIndex}
                  direction={direction}
                />
              </AnimatePresence>
            </div>
          )}

          {/* Dots Indicator */}
          {!isLoading && data && data.length > 0 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              {data.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleDotClick(index)}
                  className={`transition-all duration-300 rounded-full ${
                    index === currentIndex
                      ? "w-8 h-2 bg-primary"
                      : "w-2 h-2 bg-neutral-300 hover:bg-neutral-400"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function TopIdeaCard({
  idea,
  index,
  direction,
}: {
  idea: Idea;
  index: number;
  direction: number;
}) {
  const authorName = idea.author?.username || "Unknown";
  const authorAvatar = authorName
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const description = idea.summary || idea.raw_submission || "";
  const votes = idea.voteCount ?? 0;

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? "100%" : "-100%",
      opacity: 0,
      scale: 0.95,
      filter: "blur(4px)",
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      filter: "blur(0px)",
    },
    exit: (direction: number) => ({
      x: direction < 0 ? "100%" : "-100%",
      opacity: 0,
      scale: 0.95,
      filter: "blur(4px)",
    }),
  };

  return (
    <motion.div
      custom={direction}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{
        x: {
          type: "tween",
          ease: [0.25, 0.1, 0.25, 1],
          duration: 0.6,
        },
        opacity: {
          type: "tween",
          ease: [0.25, 0.1, 0.25, 1],
          duration: 0.5,
        },
        scale: {
          type: "tween",
          ease: [0.25, 0.1, 0.25, 1],
          duration: 0.6,
        },
        filter: {
          type: "tween",
          ease: [0.25, 0.1, 0.25, 1],
          duration: 0.5,
        },
      }}
      className="absolute inset-0 w-full h-full"
    >
      <Link href={`/idea/${idea._id}`} className="block w-full h-full">
        <div
          className="relative overflow-hidden rounded-[40px] h-full cursor-pointer bg-primary"
          style={{
            background:
              "linear-gradient(145deg, var(--color-primary-dark) 0%, var(--color-primary) 50%, var(--color-primary-light) 100%)",
          }}
        >
          {/* Subtle gradient overlay for depth */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at 30% 0%, rgba(255,255,255,0.03) 0%, transparent 50%)",
            }}
          />

          <div className="relative p-7 md:p-8 lg:p-10 flex flex-col h-full">
            {/* Rank Badge */}
            <div className="mb-5">
              <span
                className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-2xl text-white font-bold text-lg sm:text-xl"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.04) 100%)",
                  boxShadow:
                    "inset 0 1px 0 0 rgba(255,255,255,0.1), 0 2px 8px rgba(0,0,0,0.2)",
                }}
              >
                #{index + 1}
              </span>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col justify-center min-h-0">
              <h4 className="text-2xl sm:text-3xl lg:text-4xl font-bold gradient-text leading-[1.15] tracking-tight mb-4 line-clamp-2">
                {idea.title.length > 60
                  ? idea.title.slice(0, 57).trim() + "..."
                  : idea.title}
              </h4>
              <p className="text-base sm:text-lg text-neutral-400 leading-relaxed line-clamp-3">
                {description.length > 150
                  ? description.slice(0, 147).trim() + "..."
                  : description}
              </p>
            </div>

            {/* Footer */}
            <div className="mt-5 pt-5 border-t border-white/[0.08]">
              <div className="flex items-center justify-between gap-4">
                {/* Author */}
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl text-white flex items-center justify-center font-semibold text-sm"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)",
                    }}
                  >
                    {authorAvatar}
                  </div>
                  <div>
                    <div className="text-base font-medium text-white">
                      {authorName.length > 20
                        ? authorName.slice(0, 17).trim() + "..."
                        : authorName}
                    </div>
                    <div className="text-xs text-neutral-500">
                      {new Date(idea.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                </div>

                {/* Meta */}
                <div className="flex items-center gap-2">
                  <span
                    className="px-4 py-2 text-sm rounded-xl text-white font-medium"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)",
                    }}
                  >
                    {idea.category.length > 15
                      ? idea.category.slice(0, 12).trim() + "..."
                      : idea.category}
                  </span>
                  <span
                    className="px-4 py-2 text-sm rounded-xl text-neutral-300 font-medium flex items-center gap-1.5"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                    }}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    {votes}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
