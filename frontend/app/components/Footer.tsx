"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

  return (
    <footer className="bg-primary-dark text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-12 mb-8 sm:mb-12">
          {/* Brand */}
          <div className="col-span-2 text-center sm:text-left">
            <Link
              href="/"
              className="flex items-center justify-center sm:justify-start gap-3 mb-4"
            >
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
            <p className="text-neutral-400 max-w-none sm:max-w-sm mx-auto sm:mx-0 mb-6 text-sm sm:text-base">
              A platform for collective inquiry. Explore ideas that invite
              meaningful exploration.
            </p>
          </div>

          {/* Pages */}
          <div>
            <h3 className="font-semibold text-base sm:text-lg mb-3 sm:mb-4 gradient-text">
              Platform
            </h3>
            <ul className="space-y-2 sm:space-y-3">
              {[
                { path: "/", label: "Home" },
                { path: "/discover", label: "Discover" },
                { path: "/my-ideas", label: "My Ideas" },
                { path: "/my-bookmarks", label: "My Bookmarks" },
                { path: "/submit", label: "Submit Idea" },
              ].map(({ path, label }) => (
                <li key={path}>
                  <Link
                    href={path}
                    className={`text-sm sm:text-base transition-colors ${
                      pathname === path
                        ? "gradient-text font-semibold"
                        : "text-neutral-400 hover:gradient-hover"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="font-semibold text-base sm:text-lg mb-3 sm:mb-4 gradient-text">
              About
            </h3>
            <ul className="space-y-2 sm:space-y-3">
              {[
                { path: "/about", label: "About Sparkhive" },
                { path: "/about/idea-lifecycle", label: "Idea Lifecycle" },
                { path: "/about/sparkhive-games", label: "Sparkhive Games" },
                { path: "/about/faq", label: "FAQ" },
                { path: "/about/contact", label: "Contact Us" },
              ].map(({ path, label }) => (
                <li key={path}>
                  <Link
                    href={path}
                    className={`text-sm sm:text-base transition-colors ${
                      pathname === path
                        ? "gradient-text font-semibold"
                        : "text-neutral-400 hover:gradient-hover"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold text-base sm:text-lg mb-3 sm:mb-4 gradient-text">
              Legal
            </h3>
            <ul className="space-y-2 sm:space-y-3">
              {[
                { path: "/about/community-guidelines", label: "Guidelines" },
                {
                  path: "/about/rights-ownership",
                  label: "Rights, Credit & Intellectual Ownership",
                },
                { path: "/about/governance", label: "Governance" },
              ].map(({ path, label }) => (
                <li key={path}>
                  <Link
                    href={path}
                    className={`text-sm sm:text-base transition-colors ${
                      pathname === path
                        ? "gradient-text font-semibold"
                        : "text-neutral-400 hover:gradient-hover"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 sm:pt-8 border-t border-green-700">
          <p className="text-neutral-400 text-xs sm:text-sm text-center">
            © {new Date().getFullYear()} Sparkhive.
          </p>
        </div>
      </div>
    </footer>
  );
}
