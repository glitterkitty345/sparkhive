"use client";

import type React from "react";
import { useRef, useEffect, useState } from "react";
import { clsx } from "clsx";

const cards = [
  {
    title: "Share Ideas",
    description:
      "Share speculative ideas. They don't need to be complete, just worth exploring.",
    icon: (
      <svg
        className="w-8 h-8 text-[#72b52f]"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
        />
      </svg>
    ),
    color: "bg-primary-dark border-primary",
  },
  {
    title: "Discover & Explore",
    description:
      "Browse ideas across science, technology, and future thinking. Find inspiration in the collective mind.",
    icon: (
      <svg
        className="w-8 h-8 text-[#72b52f]"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
    ),
    color: "bg-primary border-primary-light",
  },
  {
    title: "Signal Value",
    description:
      "Mark ideas as worth exploring. Help surface the most interesting possibilities to the community.",
    icon: (
      <svg
        className="w-8 h-8 text-[#72b52f]"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
        />
      </svg>
    ),
    color: "bg-primary-dark border-primary",
  },
];

function Card({
  card,
  className,
  style,
}: {
  card: (typeof cards)[0];
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={clsx(
        "w-full max-w-md p-10 rounded-2xl border flex flex-col items-center text-center shadow-xl transition-all duration-700 ease-out",
        card.color,
        className,
      )}
      style={style}
    >
      <div className="mb-6 p-5 bg-white/10 rounded-full">{card.icon}</div>
      <h3 className="text-3xl font-bold text-white mb-5">{card.title}</h3>
      <p className="text-lg text-neutral-400">{card.description}</p>
    </div>
  );
}

export default function HowItWorksCards() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const rect = container.getBoundingClientRect();
          const windowHeight = window.innerHeight;
          const containerHeight = container.offsetHeight;

          const scrollStart = windowHeight;
          const scrollEnd = -containerHeight;
          const currentPosition = rect.top;

          const rawProgress =
            (scrollStart - currentPosition) / (scrollStart - scrollEnd);
          const clampedProgress = Math.max(0, Math.min(1, rawProgress));

          setProgress(clampedProgress);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const getCardStyle = (index: number): React.CSSProperties => {
    const animProgress = Math.max(0, Math.min(1, (progress - 0.15) / 0.45));

    if (index === 0) {
      return {
        transform: `translateX(${-110 * animProgress}%) rotate(${
          -10 + 10 * animProgress
        }deg) scale(${0.9 + 0.1 * animProgress})`,
        zIndex: 1,
      };
    } else if (index === 1) {
      return {
        transform: `rotate(${5 - 5 * animProgress}deg) scale(${
          0.95 + 0.05 * animProgress
        })`,
        zIndex: 2,
      };
    } else {
      return {
        transform: `translateX(${110 * animProgress}%) rotate(${
          10 - 10 * animProgress
        }deg) scale(${0.9 + 0.1 * animProgress})`,
        zIndex: 0,
      };
    }
  };

  const titleOpacity = Math.max(0, Math.min(1, progress / 0.2));

  return (
    <>
      {/* Mobile View: Vertical Stack */}
      <section className="pt-16 pb-0 px-4 bg-white lg:hidden">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-primary mb-4">
            How People Use Sparkhive
          </h2>
          <p className="text-base text-neutral-600 max-w-2xl mx-auto">
            Share speculative ideas, explore what others are thinking, and
            signal what&apos;s worth exploring further
          </p>
        </div>
        <div className="flex flex-col items-center gap-8">
          {cards.map((card, i) => (
            <Card key={i} card={card} />
          ))}
        </div>
      </section>

      {/* Desktop View: Sticky Scroll Animation */}
      <div
        ref={containerRef}
        className="hidden lg:block h-[80vh] bg-white relative"
      >
        <div className="sticky top-0 h-screen flex flex-col items-center justify-center overflow-hidden">
          <div
            className="text-center mb-10 z-20 transition-opacity duration-300"
            style={{ opacity: titleOpacity }}
          >
            <h2 className="text-5xl font-bold text-primary mb-4">
              How People Use Sparkhive
            </h2>
            <p className="text-lg text-neutral-600 max-w-2xl mx-auto px-4">
              Scroll to explore the process
            </p>
          </div>

          <div className="relative w-full max-w-6xl px-8 flex items-center justify-center h-[400px]">
            {cards.map((card, i) => (
              <Card
                key={i}
                card={card}
                className="absolute will-change-transform"
                style={getCardStyle(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
