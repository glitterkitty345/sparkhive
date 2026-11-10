"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/app/hooks/useAuth";
import EditProfileModal from "@/app/components/EditProfileModal";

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
  { path: "/about/vision", label: "What Sparkhive Is Not & Where It's Going" },
  { path: "/about/faq", label: "FAQ" },
  { path: "/about/contact", label: "Contact / Get Involved" },
];

export default function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [editProfileModalOpen, setEditProfileModalOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const { user, isLoggedIn, isLoading, logout, isPartner } = useAuth();
  const aboutDropdownRef = useRef<HTMLDivElement>(null);

  const userName = user?.username || user?.email || "User";

  const handleLogout = () => {
    logout();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        aboutDropdownRef.current &&
        !aboutDropdownRef.current.contains(event.target as Node)
      ) {
        setAboutDropdownOpen(false);
      }
    };

    if (aboutDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [aboutDropdownOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-neutral-900 text-white backdrop-blur-sm border-b border-green-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-14 h-14 sm:w-16 sm:h-16 relative flex-shrink-0">
              <Image
                src="/logo.svg"
                alt="Sparkhive logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <span className="sr-only">Sparkhive</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8">
            {[
              { path: "/", label: "Home" },
              { path: "/discover", label: "Discover" },
              { path: "/questions-fund", label: "Questions Fund" },
              { path: "/my-ideas", label: "My Ideas" },
              { path: "/my-bookmarks", label: "My Bookmarks" },
            ].map(({ path, label }) => (
              <Link
                key={path}
                href={path}
                className={`text-base font-medium transition-colors relative ${
                  pathname === path
                    ? "gradient-text after:absolute after:bottom-[-4px] after:left-0 after:right-0 after:h-0.5 after:bg-green-400"
                    : "text-neutral-300 hover:gradient-text"
                }`}
              >
                {label}
              </Link>
            ))}
            {isPartner && (
              <Link
                href="/questions-fund/my-questions"
                className={`text-base font-medium transition-colors relative ${
                  pathname === "/questions-fund/my-questions"
                    ? "gradient-text after:absolute after:bottom-[-4px] after:left-0 after:right-0 after:h-0.5 after:bg-green-400"
                    : "text-neutral-300 hover:gradient-text"
                }`}
              >
                My Questions
              </Link>
            )}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className={`text-base font-medium transition-colors relative ${
                  pathname === "/admin"
                    ? "gradient-text after:absolute after:bottom-[-4px] after:left-0 after:right-0 after:h-0.5 after:bg-green-400"
                    : "text-neutral-300 hover:gradient-text"
                }`}
              >
                Admin Dashboard
              </Link>
            )}

            {/* About Us Dropdown */}
            <div className="relative" ref={aboutDropdownRef}>
              <button
                onClick={() => setAboutDropdownOpen(!aboutDropdownOpen)}
                className={`text-base font-medium transition-colors flex items-center gap-1 ${
                  pathname.startsWith("/about")
                    ? ""
                    : "text-neutral-300 hover:gradient-text"
                }`}
              >
                <span
                  className={
                    pathname.startsWith("/about")
                      ? "gradient-text relative after:absolute after:bottom-[-4px] after:left-0 after:right-0 after:h-0.5 after:bg-green-400"
                      : ""
                  }
                >
                  About
                </span>
                <svg
                  className={`w-4 h-4 transition-transform ${aboutDropdownOpen ? "rotate-180" : ""} ${pathname.startsWith("/about") ? "text-green-400" : ""}`}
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

              {aboutDropdownOpen && (
                <div className="absolute left-0 top-full mt-2 w-64 z-50">
                  <div className="bg-neutral-800 rounded-xl shadow-lg border border-green-700 py-2 animate-in fade-in slide-in-from-top-2">
                    {aboutPages.map((page) => (
                      <Link
                        key={page.path}
                        href={page.path}
                        onClick={() => setAboutDropdownOpen(false)}
                        className={`block px-4 py-2 text-sm transition-colors ${
                          pathname === page.path
                            ? "bg-green-700 text-white font-semibold"
                            : "text-neutral-300 hover:bg-green-700 hover:text-white"
                        }`}
                      >
                        {page.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {!isLoading && isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  onBlur={() =>
                    setTimeout(() => setProfileDropdownOpen(false), 200)
                  }
                  className="flex items-center gap-3 px-3 py-1.5 rounded-full hover:bg-neutral-800 transition-colors border border-transparent hover:border-green-700"
                >
                  <div className="w-9 h-9 rounded-full bg-green-600 flex items-center justify-center shadow-sm">
                    <span className="text-white text-sm font-semibold uppercase">
                      {userName.charAt(0)}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-neutral-200 max-w-[100px] truncate hidden lg:block">
                    {userName}
                  </span>
                  <svg
                    className={`w-4 h-4 text-neutral-400 transition-transform ${
                      profileDropdownOpen ? "rotate-180" : ""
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

                {/* Dropdown Menu */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-neutral-800 rounded-xl shadow-lg border border-green-700 py-2 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-3 border-b border-green-700 mb-1">
                      <p className="text-sm font-medium text-neutral-100 truncate">
                        {userName}
                      </p>
                      <p className="text-xs text-neutral-400 truncate">
                        {user?.email}
                      </p>
                    </div>

                    <button
                      onMouseDown={() => setEditProfileModalOpen(true)}
                      className="w-full text-left px-4 py-2 text-sm text-neutral-300 hover:bg-green-700 hover:text-white transition-colors flex items-center gap-2"
                    >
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
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                      Edit Profile
                    </button>

                    <div className="h-px bg-green-700 my-1" />

                    <button
                      onMouseDown={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-600 hover:text-white transition-colors flex items-center gap-2"
                    >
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
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                        />
                      </svg>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 text-base font-medium text-neutral-200 hover:gradient-text transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="px-5 py-2 text-base font-medium text-white bg-green-600 rounded-full hover:bg-green-500 transition-all"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-neutral-200 hover:gradient-text"
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-green-700 animate-in slide-in-from-top bg-neutral-900">
            <nav className="flex flex-col gap-4">
              {[
                { path: "/", label: "Home" },
                { path: "/discover", label: "Discover" },
                { path: "/questions-fund", label: "Questions Fund" },
                { path: "/my-ideas", label: "My Ideas" },
                { path: "/my-bookmarks", label: "My Bookmarks" },
              ].map(({ path, label }) => (
                <Link
                  key={path}
                  href={path}
                  className={`text-sm py-2 px-3 rounded-lg transition-colors ${
                    pathname === path
                      ? "bg-green-700 text-white font-semibold"
                      : "text-neutral-300 hover:bg-green-600 hover:text-white font-medium"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {label}
                </Link>
              ))}

              {isPartner && (
                <Link
                  href="/questions-fund/my-questions"
                  className={`text-sm py-2 px-3 rounded-lg transition-colors ${
                    pathname === "/questions-fund/my-questions"
                      ? "bg-green-700 text-white font-semibold"
                      : "text-neutral-300 hover:bg-green-600 hover:text-white font-medium"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  My Questions
                </Link>
              )}

              {user?.role === "admin" && (
                <Link
                  href="/admin"
                  className={`text-sm py-2 px-3 rounded-lg transition-colors ${
                    pathname === "/admin"
                      ? "bg-green-700 text-white font-semibold"
                      : "text-neutral-300 hover:bg-green-600 hover:text-white font-medium"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Admin Dashboard
                </Link>
              )}

              {/* Mobile About Us Accordion */}
              <div>
                <button
                  onClick={() => setMobileAboutOpen(!mobileAboutOpen)}
                  className={`w-full text-left text-sm py-2 px-3 rounded-lg transition-colors flex items-center justify-between ${
                    pathname.startsWith("/about")
                      ? "bg-green-700 text-white font-semibold"
                      : "text-neutral-300 hover:bg-green-600 hover:text-white font-medium"
                  }`}
                >
                  About
                  <svg
                    className={`w-4 h-4 transition-transform ${mobileAboutOpen ? "rotate-180" : ""}`}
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

                {mobileAboutOpen && (
                  <div className="mt-2 pl-3 space-y-2">
                    {aboutPages.map((page) => (
                      <Link
                        key={page.path}
                        href={page.path}
                        className={`block text-xs py-2 px-3 rounded-lg transition-colors ${
                          pathname === page.path
                            ? "bg-green-600 text-white font-semibold"
                            : "text-neutral-400 hover:bg-green-700 hover:text-white"
                        }`}
                        onClick={() => {
                          setIsMenuOpen(false);
                          setMobileAboutOpen(false);
                        }}
                      >
                        {page.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3 pt-4 border-t border-green-700">
                {!isLoading && isLoggedIn ? (
                  <>
                    <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-green-700">
                      <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center">
                        <span className="text-white text-sm font-semibold uppercase">
                          {userName.charAt(0)}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-white truncate">
                        {userName}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsMenuOpen(false);
                      }}
                      className="px-4 py-3 text-sm font-medium text-center text-red-500 border border-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-colors"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="px-4 py-3 text-sm font-medium text-center text-neutral-300 border border-green-700 rounded-lg hover:bg-green-700 hover:text-white transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/signup"
                      className="px-4 py-3 text-sm font-medium text-center text-white bg-green-600 rounded-lg hover:bg-green-500 transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}

        {/* Modals */}
        <EditProfileModal
          isOpen={editProfileModalOpen}
          onClose={() => setEditProfileModalOpen(false)}
        />
      </div>
    </header>
  );
}
