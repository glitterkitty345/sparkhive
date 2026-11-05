import axios, {
  AxiosInstance,
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosResponse,
  AxiosRequestConfig,
} from "axios";
import { logError, parseError, ErrorCode } from "./errors";

// Configuration constants
const DEFAULT_TIMEOUT = 15000;
const RETRY_DELAY_BASE = 1000;
const MAX_RETRIES = 3;

// Extended config for retry logic
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retryCount?: number;
  _skipAuthRedirect?: boolean;
  _requestId?: string;
}

// Store for pending requests (for cancellation)
const pendingRequests = new Map<string, AbortController>();

/**
 * Generate a unique request ID for tracking and cancellation
 */
function generateRequestId(config: AxiosRequestConfig): string {
  return `${config.method}-${config.url}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a cancellation key from config (for deduplication)
 */
function getCancellationKey(config: AxiosRequestConfig): string {
  return `${config.method}-${config.url}`;
}

/**
 * Check if we should retry this request
 */
function shouldRetry(error: AxiosError, retryCount: number): boolean {
  if (retryCount >= MAX_RETRIES) return false;

  // Don't retry cancelled requests
  if (error.code === "ERR_CANCELED") return false;

  // Don't retry authentication errors
  if (error.response?.status === 401 || error.response?.status === 403)
    return false;

  // Don't retry validation errors
  if (error.response?.status === 400 || error.response?.status === 422)
    return false;

  // Retry network errors
  if (!error.response) return true;

  // Retry server errors and rate limiting
  const status = error.response.status;
  return status >= 500 || status === 429;
}

/**
 * Calculate retry delay with exponential backoff and jitter
 */
function getRetryDelay(retryCount: number): number {
  const exponentialDelay = RETRY_DELAY_BASE * Math.pow(2, retryCount);
  const jitter = Math.random() * 1000; // Add up to 1 second of jitter
  return Math.min(exponentialDelay + jitter, 10000); // Max 10 seconds
}

/**
 * Sleep helper for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Create axios instance with base configuration
const axiosInstance: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
  timeout: DEFAULT_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - add auth token and setup cancellation
axiosInstance.interceptors.request.use(
  (config: ExtendedAxiosRequestConfig) => {
    // Add request ID for tracking
    config._requestId = generateRequestId(config);

    // Setup cancellation if not already present
    if (!config.signal) {
      const controller = new AbortController();
      config.signal = controller.signal;

      // Store controller for potential cancellation
      const cancellationKey = getCancellationKey(config);
      pendingRequests.set(cancellationKey, controller);
    }

    // Get token from localStorage (only in browser)
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("authToken");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error: AxiosError) => {
    logError(error, "Request Interceptor");
    return Promise.reject(error);
  },
);

// Response interceptor - handle errors and retries
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Cleanup pending request on success
    const config = response.config as ExtendedAxiosRequestConfig;
    const cancellationKey = getCancellationKey(config);
    pendingRequests.delete(cancellationKey);

    return response;
  },
  async (error: AxiosError) => {
    const config = error.config as ExtendedAxiosRequestConfig;

    // Cleanup pending request
    if (config) {
      const cancellationKey = getCancellationKey(config);
      pendingRequests.delete(cancellationKey);
    }

    // Don't log cancelled requests as errors
    if (error.code === "ERR_CANCELED") {
      return Promise.reject(error);
    }

    // Handle retry logic
    if (config && shouldRetry(error, config._retryCount || 0)) {
      config._retryCount = (config._retryCount || 0) + 1;
      const delay = getRetryDelay(config._retryCount);

      if (process.env.NODE_ENV === "development") {
        console.log(
          `Retrying request (attempt ${config._retryCount}/${MAX_RETRIES}) after ${delay}ms`,
        );
      }

      await sleep(delay);
      return axiosInstance(config);
    }

    // Parse error for logging
    const appError = parseError(error);
    logError(error, `API Error: ${config?.url || "unknown"}`);

    // Handle authentication errors
    if (error.response?.status === 401 && !config?._skipAuthRedirect) {
      if (typeof window !== "undefined") {
        // Check if we're not already on the login page
        const currentPath = window.location.pathname;
        if (currentPath !== "/login" && currentPath !== "/signup") {
          // Store the current path for redirect after login
          const returnPath = encodeURIComponent(currentPath);

          // Clear auth data
          localStorage.removeItem("authToken");
          localStorage.removeItem("user");

          // Dispatch custom event for auth context to handle
          window.dispatchEvent(
            new CustomEvent("auth:logout", {
              detail: { reason: "token_expired" },
            }),
          );

          // Only redirect if it's a token expiration, not a login failure
          if (
            appError.code === ErrorCode.TOKEN_EXPIRED ||
            appError.code === ErrorCode.UNAUTHORIZED
          ) {
            window.location.href = `/login?next=${returnPath}&expired=true`;
          }
        }
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;