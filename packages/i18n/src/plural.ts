/**
 * Pluralization Rules (CLDR-compatible)
 * Used for ICU MessageFormat plural selection
 */

import type { SupportedLocale } from './locales';

export type PluralCategory = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';

export interface PluralRuleFunction {
  (n: number, ord?: boolean): PluralCategory;
}

export const PLURAL_RULES: Record<SupportedLocale, PluralRuleFunction> = {
  // Turkish: only 'other'
  tr: () => 'other',

  // English: one, other
  en: (n) => (n === 1 ? 'one' : 'other'),

  // Arabic: zero, one, two, few, many, other
  ar: (n) => {
    if (n === 0) return 'zero';
    if (n === 1) return 'one';
    if (n === 2) return 'two';
    const mod100 = n % 100;
    if (mod100 >= 3 && mod100 <= 10) return 'few';
    if (mod100 >= 11 && mod100 <= 99) return 'many';
    return 'other';
  },

  // German: one, other
  de: (n) => (n === 1 ? 'one' : 'other'),

  // French: one, other (0 is 'one' in French)
  fr: (n) => (n === 0 || n === 1 ? 'one' : 'other'),

  // Spanish: one, other
  es: (n) => (n === 1 ? 'one' : 'other'),

  // Persian: one, other
  fa: (n) => (n === 0 || n === 1 ? 'one' : 'other'),

  // Urdu: one, other
  ur: (n) => (n === 1 ? 'one' : 'other'),

  // Kurdish: only 'other'
  ku: () => 'other',

  // Pashto: zero, one, two, other
  ps: (n) => {
    if (n === 0) return 'zero';
    if (n === 1) return 'one';
    if (n === 2) return 'two';
    return 'other';
  },

  // Hebrew: one, two, other
  he: (n) => {
    if (n === 1) return 'one';
    if (n === 2) return 'two';
    return 'other';
  },

  // Russian: one, few, many, other
  ru: (n) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return 'one';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'few';
    if (mod10 === 0 || (mod10 >= 5 && mod10 <= 9) || (mod100 >= 11 && mod100 <= 14)) return 'many';
    return 'other';
  },

  // Chinese: only 'other'
  zh: () => 'other',

  // Portuguese: one, other (Brazil/Europe differ slightly, using Brazil)
  pt: (n) => (n === 1 ? 'one' : 'other'),

  // Hindi: one, other
  hi: (n) => (n === 1 ? 'one' : 'other'),

  // Bengali: one, other
  bn: (n) => (n === 1 ? 'one' : 'other'),

  // Indonesian: only 'other'
  id: () => 'other',

  // Swahili: one, other
  sw: (n) => (n === 1 ? 'one' : 'other'),

  // Amharic: one, other
  am: (n) => (n === 1 ? 'one' : 'other'),

  // Tigrinya: one, other
  ti: (n) => (n === 1 ? 'one' : 'other'),

  // Oromo: one, other
  om: (n) => (n === 1 ? 'one' : 'other'),

  // Somali: one, other
  so: (n) => (n === 1 ? 'one' : 'other'),
};

/**
 * Get plural category for a number in a locale
 */
export function getPluralCategory(locale: SupportedLocale, count: number, ordinal = false): PluralCategory {
  const rule = PLURAL_RULES[locale];
  if (!rule) {
    // Fallback to English
    return PLURAL_RULES.en(count, ordinal);
  }
  return rule(count, ordinal);
}

/**
 * Select the right plural form from an object
 */
export function selectPlural<T>(
  locale: SupportedLocale,
  count: number,
  forms: Partial<Record<PluralCategory, T>>,
  ordinal = false
): T | undefined {
  const category = getPluralCategory(locale, count, ordinal);

  // Try exact match first
  if (forms[category] !== undefined) {
    return forms[category];
  }

  // Fallback chain per CLDR
  const fallbackChain: Record<PluralCategory, PluralCategory[]> = {
    zero: ['other'],
    one: ['other'],
    two: ['other'],
    few: ['many', 'other'],
    many: ['other'],
    other: [],
  };

  for (const fallback of fallbackChain[category]) {
    if (forms[fallback] !== undefined) {
      return forms[fallback];
    }
  }

  return undefined;
}

/**
 * ICU MessageFormat plural helper
 * Usage: plural(count, { one: '1 item', other: '{count} items' })
 */
export function plural<T>(
  locale: SupportedLocale,
  count: number,
  forms: Partial<Record<PluralCategory, T>>,
  ordinal = false
): T {
  const selected = selectPlural(locale, count, forms, ordinal);
  if (selected === undefined) {
    throw new Error(`No plural form found for locale ${locale}, count ${count}, category ${getPluralCategory(locale, count, ordinal)}`);
  }
  return selected;
}

/**
 * Get all plural categories for a locale (for testing/validation)
 */
export function getPluralCategories(locale: SupportedLocale): PluralCategory[] {
  const rule = PLURAL_RULES[locale];
  if (!rule) return ['other'];

  // Test numbers 0-100 to find all categories
  const categories = new Set<PluralCategory>();
  for (let i = 0; i <= 100; i++) {
    categories.add(rule(i));
    categories.add(rule(i, true)); // ordinal
  }
  return Array.from(categories);
}

/**
 * Validate that all required plural forms are provided
 */
export function validatePluralForms(
  locale: SupportedLocale,
  forms: Partial<Record<PluralCategory, string>>
): { valid: boolean; missing: PluralCategory[] } {
  const categories = getPluralCategories(locale);
  const missing = categories.filter(cat => forms[cat] === undefined);
  return {
    valid: missing.length === 0,
    missing,
  };
}

/**
 * Format number with locale-aware grouping
 */
export function formatNumber(locale: SupportedLocale, value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

/**
 * Format compact number (1.2K, 3.4M)
 */
export function formatCompactNumber(locale: SupportedLocale, value: number): string {
  return new Intl.NumberFormat(locale, {
    notation: 'compact',
    compactDisplay: 'short',
  }).format(value);
}