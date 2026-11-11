"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/hooks/useAuth";
import { usePathname } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import StatCard from "@/app/components/StatCard";
import AuroraBackground from "@/app/components/AuroraBackground";
import IdeaParticles from "@/app/components/IdeaParticles";
import HowItWorksCards from "@/app/components/HowItWorksCards";
import TopIdeas from "@/app/components/TopIdeas";
import AuthPromptModal from "@/app/components/AuthPromptModal";
import statsAPI, { PlatformStats } from "@/lib/api/stats";

export default function HomePage() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const pathname = usePathname();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [stats, setStats] = useState<PlatformStats>({
    totalIdeas: 0,
    totalCreators: 0,
    totalUpvotes: 0,
    weeklyIdeas: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      const response = await statsAPI.getPlatformStats();
      if (response.data) {
        setStats(response.data);
      }
    };
    fetchStats();
  }, []);

  const handleSubmitClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (isLoggedIn) {
      router.push("/submit");
    } else {
      setAuthModalOpen(true);
    }
  };

  const titleText = "What Is Sparkhive?";
  const [displayedTitle, setDisplayedTitle] = useState("");
  const [titleAnimStarted, setTitleAnimStarted] = useState(false);
  const [showUnderline, setShowUnderline] = useState(false);
  const whatIsSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = whatIsSectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !titleAnimStarted) {
          setTitleAnimStarted(true);
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [titleAnimStarted]);

  useEffect(() => {
    if (!titleAnimStarted) return;
    if (displayedTitle.length >= titleText.length) {
      const timer = setTimeout(() => setShowUnderline(true), 300);
      return () => clearTimeout(timer);
    }
    const timeout = setTimeout(() => {
      setDisplayedTitle(titleText.slice(0, displayedTitle.length + 1));
    }, 80);
    return () => clearTimeout(timeout);
  }, [titleAnimStarted, displayedTitle]);

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Auth Prompt Modal */}
      <AuthPromptModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        action="submit"
        currentPath={pathname}
      />

      {/* Hero Section */}
      <section className="relative pt-32 sm:pt-40 lg:pt-48 pb-32 sm:pb-40 lg:pb-48 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-screen flex items-center">
        {/* Aurora Background */}
        <AuroraBackground />
        <IdeaParticles />

        <div className="max-w-7xl mx-auto relative z-10 w-full">
          <div className="text-center max-w-4xl mx-auto space-y-6 sm:space-y-8">
            <h1 className="text-center text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-white">
              Spark<span className="gradient-text">hive</span>
            </h1>
            <p className="text-lg sm:text-xl lg:text-2xl text-neutral-200 leading-relaxed max-w-3xl mx-auto">
              Sparkhive is a structured process for progressively concentrating
              attention on ideas that invite meaningful exploration.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="/discover"
                className="w-full sm:w-auto px-8 py-4 bg-white text-primary rounded-lg font-semibold text-base sm:text-lg hover:bg-neutral-100 transition-colors"
              >
                Explore Ideas
              </Link>
              <Link
                href="/submit"
                onClick={handleSubmitClick}
                className="w-full sm:w-auto px-8 py-4 bg-transparent text-white border-2 border-white rounded-lg font-semibold text-base sm:text-lg hover:bg-white/10 transition-colors"
              >
                Share an Idea
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* What Is Sparkhive Section */}
      <section
        ref={whatIsSectionRef}
        className="relative py-24 sm:py-32 lg:py-40 px-4 sm:px-6 lg:px-8 bg-primary overflow-hidden"
      >
        <div className="absolute top-1/4 left-0 w-[350px] h-[350px] bg-emerald-700/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-0 w-[350px] h-[350px] bg-green-700/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-3xl mx-auto relative z-10">
          <div className="text-center">
            <div className="inline-block">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight h-[1.2em]">
                {displayedTitle}
                {titleAnimStarted &&
                  displayedTitle.length < titleText.length && (
                    <span className="inline-block w-[3px] h-[0.9em] bg-accent ml-1 animate-pulse align-middle" />
                  )}
              </h2>
              <div className="flex items-center mt-2 mb-12">
                <div
                  className={`h-[3px] gradient-bg rounded-full transition-all duration-1000 ease-out ${
                    showUnderline ? "flex-1 opacity-100" : "w-0 opacity-0"
                  }`}
                />
                <span
                  className={`gradient-text font-bold text-[10px] leading-none ml-1.5 transition-opacity duration-500 delay-700 ${
                    showUnderline ? "opacity-100" : "opacity-0"
                  }`}
                >
                  ●
                </span>
              </div>
            </div>
          </div>
          <div className="space-y-6 text-base sm:text-lg text-neutral-400 leading-relaxed text-justify">
            <p>
              As a member of Sparkhive, you join a community where people share
              ideas and perspectives about science, society, technology, and the
              future.
            </p>
            <p>
              You can post new ideas, ask questions, offer opinions, and build
              on the thinking of others. Ideas do not have to be complete — they
              simply need to be worth exploring.
            </p>
            <blockquote className="border-l-[3px] border-accent/60 pl-5 py-3">
              <p className="text-lg sm:text-xl font-medium text-white/80 italic">
                &ldquo;The focus here is thoughtful discussion, not
                popularity.&rdquo;
              </p>
            </blockquote>
            <p>
              Over time, ideas showing sustained curiosity may advance into
              programs like{" "}
              <span className="gradient-text font-semibold">Sparkhive Games</span>
              , which provide structured pathways for deeper exploration and
              potential R&amp;D support.
            </p>
          </div>
          <div className="mt-10 text-center">
            <Link
              href="/about/sparkhive-games"
              className="inline-flex items-center gap-3 px-6 py-3 rounded-lg border border-white/10 text-white/80 text-sm font-medium hover:border-white/25 hover:text-white transition-all group"
            >
              Learn more about Sparkhive Games
              <svg
                className="w-4 h-4 transition-transform group-hover:translate-x-0.5 text-neutral-500 group-hover:text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section (Scroll Animation) */}
      <HowItWorksCards />
      <TopIdeas />

      <section className="pt-8 sm:pt-12 pb-24 sm:pb-32 px-4 sm:px-6 lg:px-8 bg-primary">
        <div className="max-w-7xl mx-auto">
          <div className="gradient-bg p-1 rounded-3xl">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-10 lg:gap-0 bg-primary rounded-3xl">
              <StatCard
                value={stats.totalIdeas}
                label="Ideas Shared"
                suffix="+"
              />
              <StatCard
                value={stats.totalCreators}
                label="Creators"
                suffix="+"
              />
              <StatCard value={stats.totalUpvotes} label="Upvotes" suffix="+" />
              <StatCard value={stats.weeklyIdeas} label="Weekly Ideas" suffix="+" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 sm:py-24 lg:py-32 px-4 sm:px-6 lg:px-8 bg-white overflow-hidden">
        {/* Subtle Aurora Blob overlay */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-300/40 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-primary tracking-tight">
            Ready to Share Your Ideas?
          </h2>
          <p className="text-lg sm:text-xl text-neutral-600 mb-10 leading-relaxed max-w-2xl mx-auto">
            You don’t need a finished answer to begin exploring.{" "}
          </p>
          <Link
            href="/submit"
            onClick={handleSubmitClick}
            className="inline-block px-10 py-5 bg-primary text-white rounded-xl font-medium text-lg hover:bg-primary-hover hover:scale-105 transition-transform duration-200 shadow-lg hover:shadow-xl"
          >
            Share an Idea
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}