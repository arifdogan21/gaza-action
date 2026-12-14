/** @type {import('next-intl/config').Config} */
module.exports = {
  // Source locale for extraction
  sourceLocale: 'tr',

  // All supported locales
  locales: [
    'tr', 'en', 'ar', 'de', 'fr', 'es', 'fa', 'ur', 'ku', 'ps', 'he',
    'ru', 'zh', 'pt', 'hi', 'bn', 'id', 'sw', 'am', 'ti', 'om', 'so'
  ],

  // RTL locales
  rtlLocales: ['ar', 'fa', 'ur', 'he', 'ku', 'ps'],

  // Path to locale files
  localePath: '../packages/i18n/locales',

  // Namespace separator
  namespaceSeparator: '.',

  // Pluralization
  pluralRules: {
    // CLDR plural categories
    tr: 'other',
    en: (n) => (n === 1 ? 'one' : 'other'),
    ar: (n) => {
      if (n === 0) return 'zero';
      if (n === 1) return 'one';
      if (n === 2) return 'two';
      if (n % 100 >= 3 && n % 100 <= 10) return 'few';
      if (n % 100 >= 11 && n % 100 <= 99) return 'many';
      return 'other';
    },
    fa: 'other',
    ur: (n) => (n === 1 ? 'one' : 'other'),
    he: (n) => {
      if (n === 1) return 'one';
      if (n === 2) return 'two';
      return 'other';
    },
    ku: 'other',
    ps: (n) => {
      if (n === 0) return 'zero';
      if (n === 1) return 'one';
      if (n === 2) return 'two';
      return 'other';
    },
    ru: (n) => {
      if (n % 10 === 1 && n % 100 !== 11) return 'one';
      if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return 'few';
      if (n % 10 === 0 || (n % 10 >= 5 && n % 10 <= 9) || (n % 100 >= 11 && n % 100 <= 14)) return 'many';
      return 'other';
    },
    zh: 'other',
    pt: (n) => (n === 1 ? 'one' : 'other'),
    hi: (n) => (n === 1 ? 'one' : 'other'),
    bn: (n) => (n === 1 ? 'one' : 'other'),
    id: 'other',
    sw: (n) => (n === 1 ? 'one' : 'other'),
    am: (n) => (n === 1 ? 'one' : 'other'),
    ti: (n) => (n === 1 ? 'one' : 'other'),
    om: (n) => (n === 1 ? 'one' : 'other'),
    so: (n) => (n === 1 ? 'one' : 'other'),
  },

  // Extraction settings
  extract: {
    // Files to scan for translations
    include: [
      'app/**/*.{ts,tsx}',
      'components/**/*.{ts,tsx}',
      'lib/**/*.{ts,tsx}',
    ],
    // Files to exclude
    exclude: [
      'node_modules/**',
      '.next/**',
      '*.d.ts',
      '**/*.test.{ts,tsx}',
      '**/*.spec.{ts,tsx}',
      '**/*.stories.{ts,tsx}',
    ],
    // Custom extractors
    customExtractors: [
      // Extract from t('key') and useTranslations('namespace')('key')
      {
        pattern: /(?:t|useTranslations)\(['"]([^'"]+)['"]\)/g,
        group: 1,
      },
      // Extract from Trans component
      {
        pattern: /<Trans[^>]*>[\s\S]*?<\/Trans>/g,
        transform: (match) => {
          const i18nKey = match.match(/i18nKey=['"]([^'"]+)['"]/);
          return i18nKey ? [i18nKey[1]] : [];
        },
      },
    ],
  },

  // Compilation settings
  compile: {
    // Output format: 'esm' | 'cjs' | 'json'
    format: 'esm',
    // Output directory
    outDir: '.next/intl',
    // Chunk size for lazy loading
    chunkSize: 50,
    // Generate type declarations
    declare: true,
    // Strict mode
    strict: true,
  },

  // Rich text formatting
  richText: {
    // Allowed tags for rich text translations
    allowedTags: ['b', 'i', 'em', 'strong', 'a', 'br', 'span', 'mark', 'code'],
    // Allowed attributes
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      span: ['className', 'dir'],
      mark: ['className'],
      code: ['className'],
    },
  },

  // Time zone for date formatting
  timeZone: 'UTC',

  // Default locale for fallback
  defaultLocale: 'tr',
};