/**
 * Gaza Action Shared Types
 * TypeScript types shared across all packages
 */

export * from './activitypub';
export * from './api';
export * from './matrix';
export * from './common';

// ==========================================
// COMMON TYPES
// ==========================================

export type UUID = string & { readonly __brand: unique symbol };
export type ISODateString = string & { readonly __brand: unique symbol };
export type URLString = string & { readonly __brand: unique symbol };
export type EmailString = string & { readonly __brand: unique symbol };
export type HandleString = string & { readonly __brand: unique symbol }; // @user@domain

export function uuid(id: string): UUID {
  return id as UUID;
}

export function isoDate(date: Date | string): ISODateString {
  return (typeof date === 'string' ? date : date.toISOString()) as ISODateString;
}

export function urlString(url: string): URLString {
  return url as URLString;
}

export function emailString(email: string): EmailString {
  return email as EmailString;
}

export function handleString(handle: string): HandleString {
  return handle as HandleString;
}

// Pagination
export interface PaginationParams {
  page?: number;
  limit?: number;
  cursor?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  nextCursor?: string;
}

// Error types
export interface APIError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  statusCode: number;
}

export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 500,
    public readonly details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

// Result type for functional error handling
export type Result<T, E = AppError> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

// Environment
export type Environment = 'development' | 'staging' | 'production' | 'test';

export function getEnvironment(): Environment {
  return (process.env.NODE_ENV as Environment) || 'development';
}

export function isProduction(): boolean {
  return getEnvironment() === 'production';
}

export function isDevelopment(): boolean {
  return getEnvironment() === 'development';
}