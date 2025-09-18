import { z } from "zod";
import type { Result } from "./result";

/**
 * Standardized API response utilities
 *
 * This module provides consistent response formatting across all API endpoints
 * following the Result pattern and ensuring type safety.
 */

// Base response schemas
export const BaseResponseSchema = z.object({
  success: z.boolean(),
  data: z.unknown().optional(),
  error: z.string().optional(),
  timestamp: z.string().optional(),
});

export const PaginatedResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    items: z.array(z.unknown()),
    pagination: z.object({
      page: z.number(),
      limit: z.number(),
      total: z.number(),
      totalPages: z.number(),
    }),
  }),
  error: z.string().optional(),
  timestamp: z.string().optional(),
});

// Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp?: string;
}

export interface PaginatedApiResponse<T = unknown> {
  success: boolean;
  data: {
    items: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
  error?: string;
  timestamp?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

/**
 * Create a successful API response
 */
export function createSuccessResponse<T>(
  data: T,
  timestamp?: string
): ApiResponse<T> {
  return {
    success: true,
    data,
    timestamp: timestamp || new Date().toISOString(),
  };
}

/**
 * Create an error API response
 */
export function createErrorResponse(
  error: string,
  timestamp?: string
): ApiResponse<never> {
  return {
    success: false,
    error,
    timestamp: timestamp || new Date().toISOString(),
  };
}

/**
 * Create a paginated API response
 */
export function createPaginatedResponse<T>(
  items: T[],
  pagination: {
    page: number;
    limit: number;
    total: number;
  },
  timestamp?: string
): PaginatedApiResponse<T> {
  const totalPages = Math.ceil(pagination.total / pagination.limit);

  return {
    success: true,
    data: {
      items,
      pagination: {
        ...pagination,
        totalPages,
      },
    },
    timestamp: timestamp || new Date().toISOString(),
  };
}

/**
 * Convert a Result to an API response
 */
export function resultToApiResponse<T>(
  result: Result<T>,
  timestamp?: string
): ApiResponse<T> {
  if (result.success) {
    return createSuccessResponse(result.value, timestamp);
  }
  return createErrorResponse(
    result.error?.message || "An error occurred",
    timestamp
  );
}

/**
 * Convert a Result to a paginated API response
 */
export function resultToPaginatedApiResponse<T>(
  result: Result<{ items: T[]; total: number }>,
  pagination: { page: number; limit: number },
  timestamp?: string
): PaginatedApiResponse<T> {
  if (result.success) {
    return createPaginatedResponse(
      result.value.items,
      { ...pagination, total: result.value.total },
      timestamp
    );
  }
  return {
    success: false,
    data: {
      items: [],
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: 0,
        totalPages: 0,
      },
    },
    error: result.error?.message || "An error occurred",
    timestamp: timestamp || new Date().toISOString(),
  };
}

/**
 * Create a validation error response
 */
export function createValidationErrorResponse(
  errors: string[],
  timestamp?: string
): ApiResponse<never> {
  return {
    success: false,
    error: `Validation failed: ${errors.join(", ")}`,
    timestamp: timestamp || new Date().toISOString(),
  };
}

/**
 * Create a not found error response
 */
export function createNotFoundResponse(
  resource: string,
  timestamp?: string
): ApiResponse<never> {
  return {
    success: false,
    error: `${resource} not found`,
    timestamp: timestamp || new Date().toISOString(),
  };
}

/**
 * Create an unauthorized error response
 */
export function createUnauthorizedResponse(
  timestamp?: string
): ApiResponse<never> {
  return {
    success: false,
    error: "Unauthorized",
    timestamp: timestamp || new Date().toISOString(),
  };
}

/**
 * Create a forbidden error response
 */
export function createForbiddenResponse(
  timestamp?: string
): ApiResponse<never> {
  return {
    success: false,
    error: "Forbidden",
    timestamp: timestamp || new Date().toISOString(),
  };
}

/**
 * Create a server error response
 */
export function createServerErrorResponse(
  error?: string,
  timestamp?: string
): ApiResponse<never> {
  return {
    success: false,
    error: error || "Internal server error",
    timestamp: timestamp || new Date().toISOString(),
  };
}

/**
 * HTTP status code mapping
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
} as const;

/**
 * Get appropriate HTTP status code for API response
 */
export function getHttpStatus(response: ApiResponse): number {
  if (response.success) {
    return HTTP_STATUS.OK;
  }

  // Map error types to HTTP status codes
  if (response.error?.includes("not found")) {
    return HTTP_STATUS.NOT_FOUND;
  }
  if (response.error?.includes("Unauthorized")) {
    return HTTP_STATUS.UNAUTHORIZED;
  }
  if (response.error?.includes("Forbidden")) {
    return HTTP_STATUS.FORBIDDEN;
  }
  if (response.error?.includes("Validation failed")) {
    return HTTP_STATUS.UNPROCESSABLE_ENTITY;
  }

  return HTTP_STATUS.INTERNAL_SERVER_ERROR;
}

/**
 * Response helper functions for Elysia routes
 */

/**
 * Send success response
 */
export function sendSuccessResponse<T>(
  data: T,
  set?: { status?: number } | null
) {
  const response = createSuccessResponse(data);
  if (set) {
    set.status = HTTP_STATUS.OK;
  }
  return response;
}

/**
 * Send error response
 */
export function sendErrorResponse(
  error: string,
  statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  set?: { status?: number } | null
) {
  const response = createErrorResponse(error);
  if (set) {
    set.status = statusCode;
  }
  return response;
}

/**
 * Send not found response
 */
export function sendNotFoundResponse(
  resource: string,
  set?: { status?: number } | null
) {
  const response = createNotFoundResponse(resource);
  if (set) {
    set.status = HTTP_STATUS.NOT_FOUND;
  }
  return response;
}

/**
 * Send unauthorized response
 */
export function sendUnauthorizedResponse(set?: { status?: number } | null) {
  const response = createUnauthorizedResponse();
  if (set) {
    set.status = HTTP_STATUS.UNAUTHORIZED;
  }
  return response;
}

/**
 * Send forbidden response
 */
export function sendForbiddenResponse(set?: { status?: number } | null) {
  const response = createForbiddenResponse();
  if (set) {
    set.status = HTTP_STATUS.FORBIDDEN;
  }
  return response;
}

/**
 * Send validation error response
 */
export function sendValidationErrorResponse(
  errors: string[],
  set?: { status?: number } | null
) {
  const response = createValidationErrorResponse(errors);
  if (set) {
    set.status = HTTP_STATUS.UNPROCESSABLE_ENTITY;
  }
  return response;
}
