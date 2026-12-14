/**
 * Locale configuration and metadata
 */

export const SUPPORTED_LOCALES = [
  'tr', 'en', 'ar', 'de', 'fr', 'es', 'fa', 'ur', 'ku', 'ps', 'he',
  'ru', 'zh', 'pt', 'hi', 'bn', 'id', 'sw', 'am', 'ti', 'om', 'so'
] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const RTL_LOCALES: SupportedLocale[] = [
  'ar', 'fa', 'ur', 'he', 'ku', 'ps'
];

export const LOCALE_METADATA: Record<SupportedLocale, LocaleMetadata> = {
  tr: { code: 'tr', name: 'Türkçe', nativeName: 'Türkçe', flag: '🇹🇷', rtl: false, pluralCategories: ['other'] },
  en: { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸', rtl: false, pluralCategories: ['one', 'other'] },
  ar: { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', rtl: true, pluralCategories: ['zero', 'one', 'two', 'few', 'many', 'other'] },
  de: { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', rtl: false, pluralCategories: ['one', 'other'] },
  fr: { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', rtl: false, pluralCategories: ['one', 'other'] },
  es: { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', rtl: false, pluralCategories: ['one', 'other'] },
  fa: { code: 'fa', name: 'Persian', nativeName: 'فارسی', flag: '🇮🇷', rtl: true, pluralCategories: ['one', 'other'] },
  ur: { code: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰', rtl: true, pluralCategories: ['one', 'other'] },
  ku: { code: 'ku', name: 'Kurdish', nativeName: 'Kurdî', flag: '🏳️', rtl: true, pluralCategories: ['other'] },
  ps: { code: 'ps', name: 'Pashto', nativeName: 'پښتو', flag: '🇦🇫', rtl: true, pluralCategories: ['zero', 'one', 'two', 'other'] },
  he: { code: 'he', name: 'Hebrew', nativeName: 'עברית', flag: '🇮🇱', rtl: true, pluralCategories: ['one', 'two', 'other'] },
  ru: { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', rtl: false, pluralCategories: ['one', 'few', 'many', 'other'] },
  zh: { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳', rtl: false, pluralCategories: ['other'] },
  pt: { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', rtl: false, pluralCategories: ['one', 'other'] },
  hi: { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', rtl: false, pluralCategories: ['one', 'other'] },
  bn: { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩', rtl: false, pluralCategories: ['one', 'other'] },
  id: { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩', rtl: false, pluralCategories: ['other'] },
  sw: { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', flag: '🇰🇪', rtl: false, pluralCategories: ['one', 'other'] },
  am: { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', flag: '🇪🇹', rtl: false, pluralCategories: ['one', 'other'] },
  ti: { code: 'ti', name: 'Tigrinya', nativeName: 'ትግርኛ', flag: '🇪🇷', rtl: false, pluralCategories: ['one', 'other'] },
  om: { code: 'om', name: 'Oromo', nativeName: 'Afaan Oromoo', flag: '🇪🇹', rtl: false, pluralCategories: ['one', 'other'] },
  so: { code: 'so', name: 'Somali', nativeName: 'Soomaali', flag: '🇸🇴', rtl: false, pluralCategories: ['one', 'other'] },
};

export interface LocaleMetadata {
  code: SupportedLocale;
  name: string;
  nativeName: string;
  flag: string;
  rtl: boolean;
  pluralCategories: string[];
}

export function isRtl(locale: SupportedLocale): boolean {
  return RTL_LOCALES.includes(locale);
}

export function getLocaleDirection(locale: SupportedLocale): 'ltr' | 'rtl' {
  return isRtl(locale) ? 'rtl' : 'ltr';
}

export function getLocaleMetadata(locale: SupportedLocale): LocaleMetadata {
  return LOCALE_METADATA[locale];
}

export function getSupportedLocales(): SupportedLocale[] {
  return [...SUPPORTED_LOCALES];
}

export function isSupportedLocale(locale: string): locale is SupportedLocale {
  return SUPPORTED_LOCALES.includes(locale as SupportedLocale);
}

export const DEFAULT_LOCALE: SupportedLocale = 'tr';
export const FALLBACK_LOCALE: SupportedLocale = 'en';