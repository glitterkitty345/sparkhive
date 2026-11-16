"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useState } from "react";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import AuroraBackground from "@/app/components/AuroraBackground";
import IdeaParticles from "@/app/components/IdeaParticles";

const aboutPages = [
  { path: "/about", label: "About Sparkhive" },
  { path: "/about/idea-lifecycle", label: "Idea Lifecycle" },
  { path: "/about/sparkhive-games", label: "The Sparkhive Games" },
  { path: "/about/incentives-recognition", label: "Incentives & Recognition" },
  { path: "/about/partnership-model", label: "Partnership Model" },
  {
    path: "/about/rights-ownership",
    label: "Rights, Credit & Intellectual Ownership",
  },
  { path: "/about/community-guidelines", label: "Community Guidelines" },
  { path: "/about/governance", label: "Governance & Stewardship" },
  { path: "/about/vision", label: "What Sparkhive Is Not & Where It Is Going" },
  { path: "/about/faq", label: "FAQ" },
  { path: "/about/contact", label: "Contact / Get Involved" },
];

export default function AboutLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const getPageTitle = () => {
    const currentPage = aboutPages.find((page) => page.path === pathname);
    return currentPage?.label || "About Us";
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section className="relative pt-24 sm:pt-28 lg:pt-32 pb-8 sm:pb-12 lg:pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <AuroraBackground />
        <IdeaParticles />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4 lg:space-y-6">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-white">
              About{" "}
              <span
                style={{
                  background:
                    "linear-gradient(90deg, #3fa23f 0%, #72b52f 50%, #c3e35b 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                Sparkhive
              </span>
            </h1>
            <p className="text-sm sm:text-base lg:text-lg xl:text-xl text-neutral-300 leading-relaxed px-2">
              Learn about our mission, philosophy, and how Sparkhive supports
              sharing of ideas.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
        {/* Mobile Navigation Toggle */}
        <div className="lg:hidden mb-4">
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="w-full flex items-center justify-between bg-white rounded-xl border border-neutral-200 shadow-md px-4 py-3"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary"></div>
              <span className="font-semibold text-primary text-sm sm:text-base">
                {getPageTitle()}
              </span>
            </div>
            <svg
              className={`w-5 h-5 text-neutral-500 transition-transform duration-200 ${
                mobileNavOpen ? "rotate-180" : ""
              }`}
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

          {/* Mobile Navigation Dropdown */}
          {mobileNavOpen && (
            <div className="mt-2 bg-white rounded-xl border border-neutral-200 shadow-lg overflow-hidden">
              <nav className="p-2 max-h-[60vh] overflow-y-auto">
                {aboutPages.map((page) => {
                  const isActive = pathname === page.path;
                  return (
                    <Link
                      key={page.path}
                      href={page.path}
                      onClick={() => setMobileNavOpen(false)}
                      className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? "bg-primary/10 text-primary border-l-2 border-primary"
                          : "text-neutral-600 hover:text-primary hover:bg-neutral-50"
                      }`}
                    >
                      {page.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8 xl:gap-12">
          {/* Side Navigation - Desktop */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="sticky top-24">
              <div className="bg-white rounded-xl border border-neutral-200 shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-primary to-green-600 px-4 py-3">
                  <h2 className="text-base lg:text-lg font-bold text-white">
                    About Us
                  </h2>
                </div>
                <nav className="p-2">
                  {aboutPages.map((page) => {
                    const isActive = pathname === page.path;
                    return (
                      <Link
                        key={page.path}
                        href={page.path}
                        className={`block px-3 py-2 rounded-lg text-xs lg:text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-primary/10 text-primary border-l-2 border-primary shadow-sm"
                            : "text-neutral-600 hover:text-primary hover:bg-neutral-50"
                        }`}
                      >
                        {page.label}
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-3">
            <div className="bg-white rounded-xl border border-neutral-200 shadow-lg p-4 sm:p-6 lg:p-8 xl:p-10">
              {children}
            </div>
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}
