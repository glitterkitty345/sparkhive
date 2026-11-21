"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminSidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: "User Management", path: "/admin/users" },
    { label: "Idea Moderation", path: "/admin/ideas" },
    { label: "Questions Fund", path: "/admin/questions-fund" },
    { label: "Settings", path: "/admin/settings" },
  ];

  return (
    <>
      <div className="border-b border-green-800 bg-neutral-900 lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <h2 className="text-base font-bold text-white">Admin Dashboard</h2>
          <Link
            href="/"
            className="text-xs font-medium text-neutral-400 hover:text-white"
          >
            Back to App
          </Link>
        </div>
        <nav className="px-3 pb-3">
          <div className="flex gap-2 overflow-x-auto">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  pathname !== null && pathname.startsWith(item.path)
                    ? "bg-green-700 text-white"
                    : "text-neutral-400 hover:bg-neutral-800 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>

      <aside className="hidden min-h-screen w-64 flex-col border-r border-green-800 bg-neutral-900 lg:flex">
        <div className="p-6">
          <h2 className="mb-8 text-xl font-bold text-white">Admin Dashboard</h2>
          <nav className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`block rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  pathname !== null && pathname.startsWith(item.path)
                    ? "bg-green-700 text-white"
                    : "text-neutral-400 hover:bg-neutral-800 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-auto p-4">
          <Link
            href="/"
            className="flex w-full items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to App
          </Link>
        </div>
      </aside>
    </>
  );
}
