/**
 * UI Component Utilities
 * Class merging, RTL helpers, etc.
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind classes with clsx
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * RTL-aware class merging
 */
export function rtlCn(
  ltrClasses: string,
  rtlClasses: string,
  locale?: string
): string {
  if (locale && ['ar', 'fa', 'ur', 'he', 'ku', 'ps'].includes(locale)) {
    return cn(rtlClasses, ltrClasses);
  }
  return cn(ltrClasses, rtlClasses);
}

/**
 * Focus ring styles
 */
export const focusRing = cn(
  'focus-visible:outline-none',
  'focus-visible:ring-2',
  'focus-visible:ring-brand-500',
  'focus-visible:ring-offset-2',
  'focus-visible:ring-offset-white',
  'dark:focus-visible:ring-offset-gray-900'
);

/**
 * Transition styles
 */
export const transition = cn(
  'transition-all',
  'duration-200',
  'ease-in-out'
);

/**
 * Disabled styles
 */
export const disabledStyles = cn(
  'disabled:opacity-50',
  'disabled:cursor-not-allowed',
  'disabled:pointer-events-none'
);

/**
 * Visually hidden (screen reader only)
 */
export const srOnly = cn(
  'absolute',
  'w-px',
  'h-px',
  'p-0',
  '-m-px',
  'overflow-hidden',
  'whitespace-nowrap',
  'border-0',
  'clip-[rect(0,0,0,0)]'
);

/**
 * RTL-aware flex direction
 */
export function flexDir(locale?: string): string {
  return locale && ['ar', 'fa', 'ur', 'he', 'ku', 'ps'].includes(locale)
    ? 'rtl:flex-row-reverse flex-row'
    : 'flex-row';
}

/**
 * RTL-aware text alignment
 */
export function textAlign(locale?: string): string {
  return locale && ['ar', 'fa', 'ur', 'he', 'ku', 'ps'].includes(locale)
    ? 'rtl:text-right text-left'
    : 'text-left';
}

/**
 * RTL-aware margin/padding
 */
export function spaceStart(size: string, locale?: string): string {
  return locale && ['ar', 'fa', 'ur', 'he', 'ku', 'ps'].includes(locale)
    ? `rtl:mr-${size} ml-${size}`
    : `ml-${size}`;
}

export function spaceEnd(size: string, locale?: string): string {
  return locale && ['ar', 'fa', 'ur', 'he', 'ku', 'ps'].includes(locale)
    ? `rtl:ml-${size} mr-${size}`
    : `mr-${size}`;
}

export function paddingStart(size: string, locale?: string): string {
  return locale && ['ar', 'fa', 'ur', 'he', 'ku', 'ps'].includes(locale)
    ? `rtl:pr-${size} pl-${size}`
    : `pl-${size}`;
}

export function paddingEnd(size: string, locale?: string): string {
  return locale && ['ar', 'fa', 'ur', 'he', 'ku', 'ps'].includes(locale)
    ? `rtl:pl-${size} pr-${size}`
    : `pr-${size}`;
}

/**
 * Generate unique IDs for accessibility
 */
let idCounter = 0;
export function generateId(prefix = 'gaza'): string {
  return `${prefix}-${++idCounter}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Format bytes
 */
export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Format relative time
 */
export function formatRelativeTime(date: Date | string, locale: string): string {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  if (Math.abs(diffSec) < 60) return rtf.format(-diffSec, 'second');
  if (Math.abs(diffMin) < 60) return rtf.format(-diffMin, 'minute');
  if (Math.abs(diffHour) < 24) return rtf.format(-diffHour, 'hour');
  if (Math.abs(diffDay) < 30) return rtf.format(-diffDay, 'day');
  return rtf.format(-Math.floor(diffDay / 30), 'month');
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 1) + '…';
}

/**
 * Slugify string
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Throttle function
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Check if element is in viewport
 */
export function isInViewport(element: HTMLElement): boolean {
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

/**
 * Smooth scroll to element
 */
export function scrollToElement(element: HTMLElement, offset = 0): void {
  const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
  window.scrollTo({
    top: elementPosition - offset,
    behavior: 'smooth',
  });
}

/**
 * Copy to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textArea);
    }
  }
}

/**
 * Download file
 */
export function downloadFile(content: string | Blob, filename: string, type = 'text/plain'): void {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}