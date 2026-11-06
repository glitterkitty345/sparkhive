"use client";

import { Suspense } from "react";
import { useState, useEffect, useRef } from "react";
import type React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AxiosError } from "axios";
import { authAPI } from "@/lib/api/auth";
import { useAuth } from "@/app/hooks/useAuth";
import { useToast } from "@/app/components/Toast";
import { getErrorMessage } from "@/lib/errors";
import AuroraBackground from "@/app/components/AuroraBackground";
import NeuralOrb from "@/app/components/NeuralOrb";
import Image from "next/image";

function LoginContent() {
  const router = useRouter();
  const { isLoggedIn, isLoading: isAuthLoading, login } = useAuth();
  const searchParams = useSearchParams();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const toastRef = useRef(toast);
  useEffect(() => {
    toastRef.current = toast;
  }, [toast]);

  useEffect(() => {
    const expired = searchParams?.get("expired");
    if (expired === "true") {
      toastRef.current.warning("Your session has expired. Please log in again.");
    }
  }, [searchParams]);

  useEffect(() => {
    const next = searchParams?.get("next");
    if (!isAuthLoading && isLoggedIn) {
      router.push(next || "/discover");
    }
  }, [isAuthLoading, isLoggedIn, router, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setError("Email is required");
      return;
    }
    if (!password) {
      setError("Password is required");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result = await authAPI.login({ email: email.trim(), password });

      if (result.status === 200 && result.token && result.user) {
        login(result.token, result.user);
        toast.success("Welcome back!");
        const next = searchParams?.get("next");
        const safePath = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
        router.push(safePath);
      } else {
        setError(
          result.message || "Login failed. Please check your credentials.",
        );
      }
    } catch (err: unknown) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      const serverMessage = axiosErr?.response?.data?.message || "";

      if (
        serverMessage.toLowerCase().includes("pending admin approval") ||
        serverMessage.toLowerCase().includes("account is pending")
      ) {
        setError(
          "Your account is awaiting admin approval. Please check back later.",
        );
      } else if (serverMessage.toLowerCase().includes("denied")) {
        setError(
          "Your account has been denied access. Please contact support.",
        );
      } else {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isAuthLoading || isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:h-screen flex flex-col lg:flex-row lg:overflow-hidden relative">
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="absolute top-4 left-4 z-50 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 transition-all"
        aria-label="Go back"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Left Hero Section */}
      <div className="lg:w-1/2 bg-primary text-white relative overflow-hidden flex items-center justify-center p-6 sm:p-12 lg:p-16 lg:overflow-y-auto">
        <AuroraBackground className="opacity-40" />
        <NeuralOrb />

        <div className="relative z-10 max-w-lg w-full flex flex-col items-center sm:items-start sm:block">
          {/* Centered and larger logo */}
          <div className="flex justify-center w-full mb-6">
            <div className="w-20 h-20 sm:w-24 sm:h-24 relative flex-shrink-0">
              <Image
                src="/logo.svg"
                alt="Sparkhive logo"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>

          {/* Title */}
          <div className="text-center sm:text-left">
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold mb-1 sm:mb-4">
              Welcome Back to
            </h1>
            <div className="text-2xl sm:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6 gradient-text">
              Sparkhive
            </div>
          </div>

          {/* Details */}
          <div className="hidden sm:block">
            <p className="text-base sm:text-lg lg:text-xl text-neutral-300 mb-6 sm:mb-8">
              Continue your journey of innovation and collaboration. Sign in to
              access your ideas and connect with fellow creators.
            </p>

            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg
                    className="w-3 h-3 sm:w-4 sm:h-4"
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
                </div>
                <div>
                  <h3 className="font-semibold text-base sm:text-lg mb-1">
                    Access Your Ideas
                  </h3>
                  <p className="text-sm sm:text-base text-neutral-400">
                    Manage and track all your innovative concepts in one place
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg
                    className="w-3 h-3 sm:w-4 sm:h-4"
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
                </div>
                <div>
                  <h3 className="font-semibold text-base sm:text-lg mb-1">
                    Vote Worth Exploring Ideas
                  </h3>
                  <p className="text-sm sm:text-base text-neutral-400">
                    Vote on ideas you believe are worth exploring
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg
                    className="w-3 h-3 sm:w-4 sm:h-4"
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
                </div>
                <div>
                  <h3 className="font-semibold text-base sm:text-lg mb-1">
                    Track Progress
                  </h3>
                  <p className="text-sm sm:text-base text-neutral-400">
                    Monitor engagement and feedback on your ideas
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Section */}
      <div className="flex-1 lg:w-1/2 bg-zinc-50 flex items-center justify-center p-6 sm:p-12 lg:overflow-y-auto">
        <div className="w-full max-w-lg bg-white p-8 sm:p-12 rounded-3xl shadow-xl shadow-overlay/5">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-primary mb-3">Sign In</h2>
            <p className="text-neutral-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="text-primary font-semibold hover:underline"
              >
                Sign up
              </Link>
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl">
              <p className="text-sm text-red-600 font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-neutral-900 mb-2"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-3.5 bg-zinc-100 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all text-primary placeholder-neutral-400 font-medium"
                placeholder="Enter your email"
                required
                disabled={isLoading}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-neutral-900 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-5 py-3.5 pr-12 bg-zinc-100 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all text-primary placeholder-neutral-400 font-medium"
                  placeholder="Enter your password"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-primary transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? (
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
                  ) : (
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
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-white py-3.5 rounded-xl font-bold text-base hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-neutral-600">Loading...</p>
          </div>
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}