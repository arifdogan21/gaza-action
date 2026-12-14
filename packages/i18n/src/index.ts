/**
 * Gaza Action i18n Package
 * Centralized internationalization utilities
 */

export * from './locales';
export * from './rtl';
export * from './plural';
export * from './utils';

// Re-export next-intl
export {
  useTranslations,
  useLocale,
  useMessages,
  useFormatter,
  getLocale,
  getMessages,
  hasLocale,
  createNextIntlPlugin,
  unstable_setRequestLocale,
} from 'next-intl';

export type {
  Locale,
  Messages,
  TranslationValues,
  RichTextSchema,
  Formatters,
} from 'next-intl';