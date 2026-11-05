/**
 * Centralized error types and interfaces for consistent error handling
 */

export enum ErrorCode {
  // Network errors
  NETWORK_ERROR = "NETWORK_ERROR",
  TIMEOUT = "TIMEOUT",
  REQUEST_CANCELLED = "REQUEST_CANCELLED",

  // HTTP errors
  BAD_REQUEST = "BAD_REQUEST",
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",
  NOT_FOUND = "NOT_FOUND",
  CONFLICT = "CONFLICT",
  RATE_LIMITED = "RATE_LIMITED",
  SERVER_ERROR = "SERVER_ERROR",
  SERVICE_UNAVAILABLE = "SERVICE_UNAVAILABLE",

  // Validation errors
  VALIDATION_ERROR = "VALIDATION_ERROR",

  // Auth errors
  TOKEN_EXPIRED = "TOKEN_EXPIRED",
  INVALID_TOKEN = "INVALID_TOKEN",

  // Data errors
  PARSE_ERROR = "PARSE_ERROR",
  EMPTY_RESPONSE = "EMPTY_RESPONSE",
  MALFORMED_DATA = "MALFORMED_DATA",

  // Generic
  UNKNOWN = "UNKNOWN",
}

export interface AppError {
  code: ErrorCode;
  message: string;
  userMessage: string;
  statusCode?: number;
  details?: Record<string, unknown>;
  originalError?: unknown;
  retryable: boolean;
  timestamp: Date;
}

export interface ApiErrorResponse {
  status?: number;
  message?: string;
  error?: string;
  errors?: Array<{ field?: string; message: string }>;
}

// User-friendly error messages mapping
export const USER_FRIENDLY_MESSAGES: Record<ErrorCode, string> = {
  [ErrorCode.NETWORK_ERROR]:
    "Unable to connect. Please check your internet connection and try again.",
  [ErrorCode.TIMEOUT]: "The request took too long. Please try again.",
  [ErrorCode.REQUEST_CANCELLED]: "Request was cancelled.",
  [ErrorCode.BAD_REQUEST]:
    "Something went wrong with your request. Please check your input and try again.",
  [ErrorCode.UNAUTHORIZED]: "Your session has expired. Please log in again.",
  [ErrorCode.FORBIDDEN]: "You don't have permission to perform this action.",
  [ErrorCode.NOT_FOUND]: "The requested resource was not found.",
  [ErrorCode.CONFLICT]:
    "This action conflicts with existing data. Please refresh and try again.",
  [ErrorCode.RATE_LIMITED]:
    "Too many requests. Please wait a moment and try again.",
  [ErrorCode.SERVER_ERROR]:
    "Something went wrong on our end. Please try again later.",
  [ErrorCode.SERVICE_UNAVAILABLE]:
    "Service is temporarily unavailable. Please try again later.",
  [ErrorCode.VALIDATION_ERROR]: "Please check your input and try again.",
  [ErrorCode.TOKEN_EXPIRED]: "Your session has expired. Please log in again.",
  [ErrorCode.INVALID_TOKEN]: "Authentication failed. Please log in again.",
  [ErrorCode.PARSE_ERROR]:
    "We received an unexpected response. Please try again.",
  [ErrorCode.EMPTY_RESPONSE]: "No data received. Please try again.",
  [ErrorCode.MALFORMED_DATA]: "Received invalid data. Please try again.",
  [ErrorCode.UNKNOWN]: "An unexpected error occurred. Please try again.",
};

// Errors that are safe to retry
export const RETRYABLE_ERRORS: ErrorCode[] = [
  ErrorCode.NETWORK_ERROR,
  ErrorCode.TIMEOUT,
  ErrorCode.SERVER_ERROR,
  ErrorCode.SERVICE_UNAVAILABLE,
  ErrorCode.RATE_LIMITED,
];