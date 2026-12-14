/**
 * RTL (Right-to-Left) Utilities
 * Helper functions for bidirectional text support
 */

import type { SupportedLocale } from './locales';
import { isRtl, getLocaleDirection } from './locales';

/**
 * Get CSS logical property for RTL-aware styling
 */
export function logicalProperty(
  property: 'margin' | 'padding' | 'border' | 'borderRadius',
  side: 'start' | 'end' | 'top' | 'bottom' | 'inlineStart' | 'inlineEnd' | 'blockStart' | 'blockEnd'
): string {
  const mapping: Record<string, string> = {
    'margin-inline-start': 'margin-inline-start',
    'margin-inline-end': 'margin-inline-end',
    'padding-inline-start': 'padding-inline-start',
    'padding-inline-end': 'padding-inline-end',
    'border-inline-start': 'border-inline-start',
    'border-inline-end': 'border-inline-end',
    'border-radius-start-start': 'border-start-start-radius',
    'border-radius-start-end': 'border-start-end-radius',
    'border-radius-end-start': 'border-end-start-radius',
    'border-radius-end-end': 'border-end-end-radius',
  };

  const key = `${property}-${side}`;
  return mapping[key] || key;
}

/**
 * Generate RTL-aware Tailwind classes
 */
export function rtlClasses(
  ltrClass: string,
  rtlClass: string
): string {
  return `ltr:${ltrClass} rtl:${rtlClass}`;
}

/**
 * Swap values based on locale direction
 */
export function directional<T>(locale: SupportedLocale, ltr: T, rtl: T): T {
  return isRtl(locale) ? rtl : ltr;
}

/**
 * Get text alignment for locale
 */
export function textAlign(locale: SupportedLocale): 'left' | 'right' {
  return isRtl(locale) ? 'right' : 'left';
}

/**
 * Get flex direction for locale
 */
export function flexDirection(locale: SupportedLocale): 'row' | 'row-reverse' {
  return isRtl(locale) ? 'row-reverse' : 'row';
}

/**
 * Get writing mode for locale
 */
export function writingMode(locale: SupportedLocale): 'horizontal-tb' | 'vertical-rl' {
  return isRtl(locale) ? 'horizontal-tb' : 'horizontal-tb';
}

/**
 * Bidi isolation for user-generated content
 */
export function isolateBidi(text: string): string {
  // Wrap in FSI/PDI for proper isolation
  return `\u2068${text}\u2069`;
}

/**
 * Get direction attribute for HTML element
 */
export function getDirAttribute(locale: SupportedLocale): 'ltr' | 'rtl' {
  return getLocaleDirection(locale);
}

/**
 * Mirror transform for icons/images in RTL
 */
export function mirrorTransform(locale: SupportedLocale): string {
  return isRtl(locale) ? 'scaleX(-1)' : 'scaleX(1)';
}

/**
 * Logical CSS properties for Tailwind
 * Use these instead of physical properties
 */
export const LOGICAL_PROPERTIES = {
  // Margin
  'm-start': 'margin-inline-start',
  'm-end': 'margin-inline-end',
  'mx-start': 'margin-inline-start',
  'mx-end': 'margin-inline-end',
  'my-start': 'margin-block-start',
  'my-end': 'margin-block-end',

  // Padding
  'p-start': 'padding-inline-start',
  'p-end': 'padding-inline-end',
  'px-start': 'padding-inline-start',
  'px-end': 'padding-inline-end',
  'py-start': 'padding-block-start',
  'py-end': 'padding-block-end',

  // Border
  'b-start': 'border-inline-start',
  'b-end': 'border-inline-end',
  'bx-start': 'border-inline-start',
  'bx-end': 'border-inline-end',
  'by-start': 'border-block-start',
  'by-end': 'border-block-end',

  // Border radius
  'rounded-s-start': 'border-start-start-radius',
  'rounded-s-end': 'border-start-end-radius',
  'rounded-e-start': 'border-end-start-radius',
  'rounded-e-end': 'border-end-end-radius',

  // Position
  'inset-start': 'inset-inline-start',
  'inset-end': 'inset-inline-end',
  'left-start': 'left',
  'left-end': 'right',
  'right-start': 'right',
  'right-end': 'left',
  'start-0': 'inset-inline-start: 0',
  'end-0': 'inset-inline-end: 0',

  // Text align
  'text-start': 'text-align: start',
  'text-end': 'text-align: end',

  // Flex
  'justify-start': 'justify-content: flex-start',
  'justify-end': 'justify-content: flex-end',
  'items-start': 'align-items: flex-start',
  'items-end': 'align-items: flex-end',
} as const;

/**
 * Convert physical property to logical
 */
export function toLogical(
  property: string,
  value: string,
  locale: SupportedLocale
): Record<string, string> {
  if (!isRtl(locale)) {
    return { [property]: value };
  }

  const logicalMap: Record<string, string> = {
    'margin-left': 'margin-inline-start',
    'margin-right': 'margin-inline-end',
    'padding-left': 'padding-inline-start',
    'padding-right': 'padding-inline-end',
    'border-left': 'border-inline-start',
    'border-right': 'border-inline-end',
    'border-top-left-radius': 'border-start-start-radius',
    'border-top-right-radius': 'border-start-end-radius',
    'border-bottom-left-radius': 'border-end-start-radius',
    'border-bottom-right-radius': 'border-end-end-radius',
    'left': 'inset-inline-start',
    'right': 'inset-inline-end',
    'text-align: left': 'text-align: start',
    'text-align: right': 'text-align: end',
    'float: left': 'float: inline-start',
    'float: right': 'float: inline-end',
    'clear: left': 'clear: inline-start',
    'clear: right': 'clear: inline-end',
  };

  const logicalProp = logicalMap[property];
  if (logicalProp) {
    return { [logicalProp]: value };
  }

  return { [property]: value };
}

/**
 * Generate CSS custom properties for RTL-aware theming
 */
export function generateRtlCssVars(locale: SupportedLocale): Record<string, string> {
  const dir = getLocaleDirection(locale);
  return {
    '--direction': dir,
    '--start': dir === 'rtl' ? 'right' : 'left',
    '--end': dir === 'rtl' ? 'left' : 'right',
    '--start-margin': 'margin-inline-start',
    '--end-margin': 'margin-inline-end',
    '--start-padding': 'padding-inline-start',
    '--end-padding': 'padding-inline-end',
  };
}