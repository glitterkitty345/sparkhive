"use client";

import { Suspense } from "react";
import { useState, useEffect } from "react";
import type React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authAPI } from "@/lib/api/auth";
import { useAuth } from "@/app/hooks/useAuth";
import { useToast } from "@/app/components/Toast";
import { getErrorMessage } from "@/lib/errors";
import AuroraBackground from "@/app/components/AuroraBackground";
import NeuralOrb from "@/app/components/NeuralOrb";
import Image from "next/image";

function SignupContent() {
  const router = useRouter();
  const { isLoggedIn, isLoading: isAuthLoading, login } = useAuth();
  const searchParams = useSearchParams();
  const toast = useToast();
  const [step, setStep] = useState<"register" | "verify">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [role, setRole] = useState<"user" | "partner">("user");

  useEffect(() => {
    if (!isAuthLoading && isLoggedIn) {
      router.push("/discover");
    }
  }, [isAuthLoading, isLoggedIn, router]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(
        () => setResendCooldown(resendCooldown - 1),
        1000,
      );
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    if (!email.trim()) {
      setError("Email is required");
      return;
    }
    if (!password) {
      setError("Password is required");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result = await authAPI.register({
        username: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      });

      if (result.status === 200) {
        setStep("verify");
        toast.success("Verification code sent to your email!");
        setResendCooldown(60);
      } else {
        setError(result.message || "Registration failed");
      }
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!verificationCode.trim()) {
      setError("Verification code is required");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result = await authAPI.verifyCode({
        email: email.trim().toLowerCase(),
        verificationCode: verificationCode.trim(),
      });

      if (result.status === 200 && result.token && result.user) {
        login(result.token, result.user);
        toast.success("Account created successfully!");
        const next = searchParams?.get("next");
        // Prevent open redirect: only allow relative paths
        const safePath = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
        router.push(safePath);
      } else {
        setError(result.message || "Verification failed");
      }
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (resendCooldown > 0) return;

    setIsLoading(true);
    setError("");

    try {
      await authAPI.resendCode(email.trim().toLowerCase());
      toast.success("Verification code resent!");
      setResendCooldown(60);
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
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

          <div className="text-center sm:text-left">
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold mb-1 sm:mb-4">
              Start Your Creative Journey
            </h1>
          </div>

          <div className="hidden sm:block">
            <p className="text-base sm:text-lg lg:text-xl text-neutral-300 mb-6 sm:mb-8">
              Join thousands of innovators sharing ideas and building the future
              together.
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
          {step === "register" ? (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-primary mb-3">
                  Create Account
                </h2>
                <p className="text-neutral-500">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="text-primary font-semibold hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl">
                  <p className="text-sm text-red-600 font-medium">{error}</p>
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-5">
                {/* Account Type Selection */}
                <div>
                  <label className="block text-sm font-semibold text-neutral-900 mb-2">
                    I want to join as a:
                  </label>
                  <div className="grid grid-cols-2 gap-3 mb-2">
                    <button
                      type="button"
                      onClick={() => setRole("user")}
                      className={`px-4 py-3 rounded-xl border text-sm font-semibold transition-all flex flex-col items-center justify-center gap-1.5 ${
                        role === "user"
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-zinc-200 bg-white text-neutral-500 hover:border-primary/30 hover:bg-zinc-50"
                      }`}
                    >
                      <svg className="w-5 h-5 text-current" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                      Contributor
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("partner")}
                      className={`px-4 py-3 rounded-xl border text-sm font-semibold transition-all flex flex-col items-center justify-center gap-1.5 ${
                        role === "partner"
                          ? "border-accent bg-accent/5 text-accent"
                          : "border-zinc-200 bg-white text-neutral-500 hover:border-accent/30 hover:bg-zinc-50"
                      }`}
                    >
                      <svg className="w-5 h-5 text-current" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                      Partner
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-semibold text-neutral-900 mb-2"
                  >
                    Organization / Full Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={isLoading}
                    className="w-full px-5 py-3.5 bg-zinc-100 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all text-primary placeholder-neutral-400 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>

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
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                    className="w-full px-5 py-3.5 bg-zinc-100 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all text-primary placeholder-neutral-400 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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
                      placeholder="Create a strong password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={isLoading}
                      minLength={6}
                      className="w-full px-5 py-3.5 pr-12 bg-zinc-100 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all text-primary placeholder-neutral-400 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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
                  <p className="text-xs text-neutral-500 mt-2 font-medium">
                    Must be at least 6 characters
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-primary text-white py-3.5 rounded-xl font-bold text-base hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
                >
                  {isLoading ? "Creating account..." : "Create Account"}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-primary mb-3">
                  Verify Email
                </h2>
                <p className="text-neutral-500">
                  We&apos;ve sent a verification code to{" "}
                  <span className="font-bold text-primary">{email}</span>
                </p>
              </div>

              {error && (
                <div
                  className={`mb-6 p-4 ${
                    error.includes("successfully")
                      ? "bg-green-50 border-green-100"
                      : "bg-red-50 border-red-100"
                  } border rounded-xl`}
                >
                  <p
                    className={`text-sm font-medium ${
                      error.includes("successfully")
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {error}
                  </p>
                </div>
              )}

              <form onSubmit={handleVerify} className="space-y-6">
                <div>
                  <label
                    htmlFor="code"
                    className="block text-sm font-semibold text-neutral-900 mb-2"
                  >
                    Verification Code
                  </label>
                  <input
                    id="code"
                    type="text"
                    placeholder="000000"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    required
                    disabled={isLoading}
                    maxLength={6}
                    className="w-full px-5 py-4 rounded-xl border-none bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed text-center text-3xl font-bold tracking-[0.5em] text-primary placeholder-neutral-300"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-primary text-white py-3.5 rounded-xl font-bold text-base hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
                >
                  {isLoading ? "Verifying..." : "Verify Email"}
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={isLoading}
                    className="text-sm text-neutral-500 hover:text-primary font-semibold transition-colors disabled:opacity-50"
                  >
                    Didn&apos;t receive code? Resend
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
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
      <SignupContent />
    </Suspense>
  );
}