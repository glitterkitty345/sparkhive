/**
 * Error parsing and handling utilities
 */

import { AxiosError } from "axios";
import {
  AppError,
  ErrorCode,
  USER_FRIENDLY_MESSAGES,
  RETRYABLE_ERRORS,
  ApiErrorResponse,
} from "./types";

/**
 * Maps HTTP status codes to error codes
 */
function getErrorCodeFromStatus(status: number): ErrorCode {
  switch (status) {
    case 400:
      return ErrorCode.BAD_REQUEST;
    case 401:
      return ErrorCode.UNAUTHORIZED;
    case 403:
      return ErrorCode.FORBIDDEN;
    case 404:
      return ErrorCode.NOT_FOUND;
    case 409:
      return ErrorCode.CONFLICT;
    case 422:
      return ErrorCode.VALIDATION_ERROR;
    case 429:
      return ErrorCode.RATE_LIMITED;
    case 500:
      return ErrorCode.SERVER_ERROR;
    case 502:
    case 503:
    case 504:
      return ErrorCode.SERVICE_UNAVAILABLE;
    default:
      if (status >= 400 && status < 500) {
        return ErrorCode.BAD_REQUEST;
      }
      if (status >= 500) {
        return ErrorCode.SERVER_ERROR;
      }
      return ErrorCode.UNKNOWN;
  }
}

/**
 * Parse any error into a standardized AppError
 */
export function parseError(error: unknown): AppError {
  const timestamp = new Date();

  if (isAxiosError(error)) {
    return parseAxiosError(error, timestamp);
  }

  // Handle standard Error objects
  if (error instanceof Error) {
    return {
      code: ErrorCode.UNKNOWN,
      message: error.message,
      userMessage: USER_FRIENDLY_MESSAGES[ErrorCode.UNKNOWN],
      retryable: false,
      timestamp,
      originalError: error,
    };
  }

  // Handle string errors
  if (typeof error === "string") {
    return {
      code: ErrorCode.UNKNOWN,
      message: error,
      userMessage: error,
      retryable: false,
      timestamp,
      originalError: error,
    };
  }

  // Handle error-like objects
  if (isErrorLike(error)) {
    return {
      code: ErrorCode.UNKNOWN,
      message: error.message || "Unknown error",
      userMessage: error.message || USER_FRIENDLY_MESSAGES[ErrorCode.UNKNOWN],
      retryable: false,
      timestamp,
      originalError: error,
    };
  }

  // Fallback for unknown error types
  return {
    code: ErrorCode.UNKNOWN,
    message: "An unexpected error occurred",
    userMessage: USER_FRIENDLY_MESSAGES[ErrorCode.UNKNOWN],
    retryable: false,
    timestamp,
    originalError: error,
  };
}

/**
 * Parse Axios errors into AppError
 */
function parseAxiosError(
  error: AxiosError<ApiErrorResponse>,
  timestamp: Date,
): AppError {
  if (error.code === "ERR_CANCELED") {
    return {
      code: ErrorCode.REQUEST_CANCELLED,
      message: "Request was cancelled",
      userMessage: USER_FRIENDLY_MESSAGES[ErrorCode.REQUEST_CANCELLED],
      retryable: false,
      timestamp,
      originalError: error,
    };
  }

  // Network error (no response received)
  if (error.code === "ERR_NETWORK" || !error.response) {
    if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
      return {
        code: ErrorCode.TIMEOUT,
        message: "Request timed out",
        userMessage: USER_FRIENDLY_MESSAGES[ErrorCode.TIMEOUT],
        retryable: true,
        timestamp,
        originalError: error,
      };
    }

    return {
      code: ErrorCode.NETWORK_ERROR,
      message: error.message || "Network error",
      userMessage: USER_FRIENDLY_MESSAGES[ErrorCode.NETWORK_ERROR],
      retryable: true,
      timestamp,
      originalError: error,
    };
  }

  const status = error.response.status;
  const data = error.response.data;
  const code = getErrorCodeFromStatus(status);

  const serverMessage =
    data?.message ||
    data?.error ||
    (typeof data === "string" ? data : undefined) ||
    error.message ||
    "Server error";

  // For auth errors, provide specific messaging
  if (status === 401) {
    const isExpired = serverMessage?.toLowerCase().includes("expired");
    return {
      code: isExpired ? ErrorCode.TOKEN_EXPIRED : ErrorCode.UNAUTHORIZED,
      message: serverMessage,
      userMessage: isExpired
        ? USER_FRIENDLY_MESSAGES[ErrorCode.TOKEN_EXPIRED]
        : serverMessage || USER_FRIENDLY_MESSAGES[ErrorCode.UNAUTHORIZED],
      statusCode: status,
      retryable: false,
      timestamp,
      originalError: error,
      details:
        data && typeof data === "object" ? { serverResponse: data } : undefined,
    };
  }

  // For validation errors, try to extract field-specific errors
  if (status === 422 && data?.errors && Array.isArray(data.errors)) {
    return {
      code: ErrorCode.VALIDATION_ERROR,
      message: serverMessage,
      userMessage:
        data.errors.map((e: { message: string }) => e.message).join(". ") ||
        USER_FRIENDLY_MESSAGES[ErrorCode.VALIDATION_ERROR],
      statusCode: status,
      retryable: false,
      timestamp,
      originalError: error,
      details: { validationErrors: data.errors },
    };
  }

  return {
    code,
    message: serverMessage,
    userMessage: serverMessage || USER_FRIENDLY_MESSAGES[code],
    statusCode: status,
    retryable: RETRYABLE_ERRORS.includes(code),
    timestamp,
    originalError: error,
    details:
      data && typeof data === "object" ? { serverResponse: data } : undefined,
  };
}

/**
 * Type guard for Axios errors
 */
function isAxiosError(error: unknown): error is AxiosError<ApiErrorResponse> {
  return (
    typeof error === "object" &&
    error !== null &&
    "isAxiosError" in error &&
    (error as AxiosError).isAxiosError === true
  );
}

/**
 * Type guard for error-like objects
 */
function isErrorLike(
  error: unknown,
): error is { message?: string; response?: { data?: { message?: string } } } {
  return typeof error === "object" && error !== null;
}

/**
 * Extract user-friendly message from any error
 */
export function getErrorMessage(error: unknown): string {
  const appError = parseError(error);
  return appError.userMessage;
}

/**
 * Check if an error is retryable
 */
export function isRetryableError(error: unknown): boolean {
  const appError = parseError(error);
  return appError.retryable;
}

/**
 * Log error with sanitized information (no sensitive data)
 * Only logs actual errors, not expected user input validation failures
 */
export function logError(error: unknown, context?: string): void {
  try {
    const appError = parseError(error);

    // Don't log expected user errors (validation, auth failures, etc.)
    const shouldSkipLogging = [
      ErrorCode.UNAUTHORIZED,
      ErrorCode.VALIDATION_ERROR,
      ErrorCode.BAD_REQUEST,
      ErrorCode.FORBIDDEN,
      ErrorCode.CONFLICT,
      ErrorCode.REQUEST_CANCELLED,
    ].includes(appError.code);

    if (shouldSkipLogging) {
      return; // Silently skip logging for user errors
    }

    // Only log actual system/network errors
    if (process.env.NODE_ENV === "development") {
      const errorDetails = {
        code: appError.code,
        message: appError.message,
        userMessage: appError.userMessage,
        ...(appError.statusCode && { statusCode: appError.statusCode }),
        retryable: appError.retryable,
        timestamp: appError.timestamp,
      };

      console.error(`[${context || "Error"}]`, errorDetails);
    } else {
      // In production, log minimal info without sensitive data
      console.error(
        `[${context || "Error"}] ${appError.code}: ${appError.message}`,
      );
    }
  } catch {
    // Fallback if error parsing itself fails
    console.error(`[${context || "Error"}] Failed to parse error:`, error);
  }
}

/**
 * Create a safe error handler for async operations
 */
export function createSafeHandler<T>(
  handler: () => Promise<T>,
  options?: {
    onError?: (error: AppError) => void;
    fallback?: T;
    context?: string;
  },
): Promise<T | undefined> {
  return handler().catch((error) => {
    const appError = parseError(error);
    logError(error, options?.context);
    options?.onError?.(appError);
    return options?.fallback;
  });
}