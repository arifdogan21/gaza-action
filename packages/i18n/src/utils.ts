/**
 * i18n Utility Functions
 * Common helpers for internationalization
 */

import type { SupportedLocale } from './locales';
import { SUPPORTED_LOCALES, DEFAULT_LOCALE, FALLBACK_LOCALE, isSupportedLocale, LOCALE_METADATA } from './locales';
import { getPluralCategory, plural } from './plural';
import { isRtl, getLocaleDirection, directional } from './rtl';

/**
 * Normalize locale code (lowercase, handle aliases)
 */
export function normalizeLocale(locale: string): SupportedLocale {
  const normalized = locale.toLowerCase().replace(/_/g, '-').split('-')[0];
  if (isSupportedLocale(normalized)) {
    return normalized;
  }
  // Handle common aliases
  const aliases: Record<string, SupportedLocale> = {
    'zh-cn': 'zh',
    'zh-tw': 'zh',
    'pt-br': 'pt',
    'pt-pt': 'pt',
    'ar-sa': 'ar',
    'ar-eg': 'ar',
    'fa-ir': 'fa',
    'ur-pk': 'ur',
    'he-il': 'he',
    'ku-tr': 'ku',
    'ps-af': 'ps',
    'ru-ru': 'ru',
    'hi-in': 'hi',
    'bn-bd': 'bn',
    'id-id': 'id',
    'sw-ke': 'sw',
    'am-et': 'am',
    'ti-er': 'ti',
    'om-et': 'om',
    'so-so': 'so',
  };
  return aliases[normalized] || DEFAULT_LOCALE;
}

/**
 * Parse Accept-Language header
 */
export function parseAcceptLanguage(header: string): SupportedLocale[] {
  const entries = header
    .split(',')
    .map(part => {
      const [locale, q = '1'] = part.trim().split(';q=');
      return { locale: normalizeLocale(locale), quality: parseFloat(q) };
    })
    .filter(({ quality }) => quality > 0)
    .sort((a, b) => b.quality - a.quality);

  return entries.map(({ locale }) => locale);
}

/**
 * Negotiate best locale from user preferences
 */
export function negotiateLocale(
  userLocales: SupportedLocale[],
  availableLocales: SupportedLocale[] = SUPPORTED_LOCALES
): SupportedLocale {
  for (const userLocale of userLocales) {
    if (availableLocales.includes(userLocale)) {
      return userLocale;
    }
    // Try parent locale (e.g., 'zh-CN' -> 'zh')
    const parent = userLocale.split('-')[0];
    if (availableLocales.includes(parent as SupportedLocale)) {
      return parent as SupportedLocale;
    }
  }
  return DEFAULT_LOCALE;
}

/**
 * Get locale from pathname (e.g., /ar/campaigns -> 'ar')
 */
export function getLocaleFromPathname(pathname: string): SupportedLocale | null {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) return null;
  const firstSegment = segments[0];
  return isSupportedLocale(firstSegment) ? firstSegment : null;
}

/**
 * Remove locale prefix from pathname
 */
export function removeLocalePrefix(pathname: string): string {
  const locale = getLocaleFromPathname(pathname);
  if (!locale) return pathname;
  return pathname.slice(`/${locale}`.length) || '/';
}

/**
 * Add locale prefix to pathname
 */
export function addLocalePrefix(pathname: string, locale: SupportedLocale): string {
  const cleanPath = removeLocalePrefix(pathname);
  if (locale === DEFAULT_LOCALE) {
    return cleanPath; // Default locale doesn't need prefix
  }
  return `/${locale}${cleanPath}`;
}

/**
 * Generate alternate URLs for hreflang
 */
export function generateAlternateUrls(
  baseUrl: string,
  pathname: string,
  currentLocale: SupportedLocale
): Record<string, string> {
  const alternates: Record<string, string> = {};
  const cleanPath = removeLocalePrefix(pathname);

  for (const locale of SUPPORTED_LOCALES) {
    const url = new URL(baseUrl);
    url.pathname = addLocalePrefix(cleanPath, locale);
    alternates[locale] = url.toString();
  }

  // x-default
  alternates['x-default'] = new URL(baseUrl).origin + addLocalePrefix(cleanPath, DEFAULT_LOCALE);

  return alternates;
}

/**
 * Get locale display name in another locale
 */
export function getLocaleDisplayName(
  targetLocale: SupportedLocale,
  displayLocale: SupportedLocale = 'en'
): string {
  const metadata = LOCALE_METADATA[targetLocale];
  if (!metadata) return targetLocale;

  // For now, return native name. In production, use Intl.DisplayNames
  return metadata.nativeName;
}

/**
 * Format date with locale
 */
export function formatDate(
  locale: SupportedLocale,
  date: Date | number | string,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }
): string {
  return new Intl.DateTimeFormat(locale, options).format(new Date(date));
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(
  locale: SupportedLocale,
  date: Date | number | string,
  baseDate = new Date()
): string {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const diffMs = new Date(date).getTime() - baseDate.getTime();
  const diffSec = Math.round(diffMs / 1000);
  const diffMin = Math.round(diffSec / 60);
  const diffHour = Math.round(diffMin / 60);
  const diffDay = Math.round(diffHour / 24);

  if (Math.abs(diffSec) < 60) return rtf.format(diffSec, 'second');
  if (Math.abs(diffMin) < 60) return rtf.format(diffMin, 'minute');
  if (Math.abs(diffHour) < 24) return rtf.format(diffHour, 'hour');
  return rtf.format(diffDay, 'day');
}

/**
 * Format list (e.g., "A, B, and C")
 */
export function formatList(
  locale: SupportedLocale,
  items: string[],
  type: 'conjunction' | 'disjunction' | 'unit' = 'conjunction'
): string {
  return new Intl.ListFormat(locale, { type }).format(items);
}

/**
 * Format currency
 */
export function formatCurrency(
  locale: SupportedLocale,
  value: number,
  currency = 'USD',
  options: Intl.NumberFormatOptions = {}
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    ...options,
  }).format(value);
}

/**
 * Get text direction CSS class
 */
export function getDirectionClass(locale: SupportedLocale): string {
  return isRtl(locale) ? 'rtl' : 'ltr';
}

/**
 * Get HTML lang attribute
 */
export function getLangAttribute(locale: SupportedLocale): string {
  // Handle locale variants for HTML lang
  const langMap: Record<SupportedLocale, string> = {
    tr: 'tr',
    en: 'en',
    ar: 'ar',
    de: 'de',
    fr: 'fr',
    es: 'es',
    fa: 'fa',
    ur: 'ur',
    ku: 'ku',
    ps: 'ps',
    he: 'he',
    ru: 'ru',
    zh: 'zh',
    pt: 'pt',
    hi: 'hi',
    bn: 'bn',
    id: 'id',
    sw: 'sw',
    am: 'am',
    ti: 'ti',
    om: 'om',
    so: 'so',
  };
  return langMap[locale] || locale;
}

/**
 * Detect locale from browser (client-side)
 */
export function detectBrowserLocale(): SupportedLocale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;

  const navigatorLocale = navigator.language || navigator.languages?.[0] || DEFAULT_LOCALE;
  return normalizeLocale(navigatorLocale);
}

/**
 * Store user locale preference
 */
export function setUserLocale(locale: SupportedLocale): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('gaza-action:locale', locale);
    document.documentElement.lang = getLangAttribute(locale);
    document.documentElement.dir = getLocaleDirection(locale);
  }
}

/**
 * Get stored user locale preference
 */
export function getUserLocale(): SupportedLocale | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem('gaza-action:locale');
  return stored && isSupportedLocale(stored) ? stored : null;
}

/**
 * Clear user locale preference
 */
export function clearUserLocale(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('gaza-action:locale');
  }
}

/**
 * Translation key validation
 */
export function validateTranslationKey(key: string): boolean {
  // Keys should be dot-separated, lowercase, alphanumeric + underscore
  return /^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)*$/.test(key);
}

/**
 * Generate translation key from component path
 */
export function generateTranslationKey(
  componentPath: string,
  feature: string,
  description: string
): string {
  const parts = componentPath
    .split('/')
    .filter(p => p && !p.startsWith('.'))
    .map(p => p.replace(/\.(tsx?|jsx?)$/, ''));
  const featurePart = feature.toLowerCase().replace(/\s+/g, '_');
  const descPart = description.toLowerCase().replace(/\s+/g, '_');
  return [...parts, featurePart, descPart].join('.');
}

/**
 * Interpolate translation string with values
 */
export function interpolate(
  template: string,
  values: Record<string, string | number | Date>
): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    const value = values[key];
    if (value === undefined || value === null) return match;
    if (value instanceof Date) return value.toISOString();
    return String(value);
  });
}

/**
 * ICU MessageFormat-like plural interpolation
 */
export function pluralInterpolate(
  locale: SupportedLocale,
  count: number,
  forms: Record<string, string>,
  values: Record<string, string | number> = {}
): string {
  const form = plural(locale, count, forms);
  return interpolate(form, { count, ...values });
}