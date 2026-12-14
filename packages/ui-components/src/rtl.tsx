/**
 * RTL Provider and Hooks
 * Context for RTL-aware components
 */

import * as React from 'react';
import type { SupportedLocale } from '@gaza-action/i18n';
import { isRtl, getLocaleDirection, RTL_LOCALES } from '@gaza-action/i18n';

interface RTLContextValue {
  locale: SupportedLocale;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
}

const RTLContext = React.createContext<RTLContextValue | null>(null);

interface RTLProviderProps {
  locale: SupportedLocale;
  children: React.ReactNode;
}

export function RTLProvider({ locale, children }: RTLProviderProps) {
  const dir = getLocaleDirection(locale);
  const value = React.useMemo(
    () => ({ locale, dir, isRtl: dir === 'rtl' }),
    [locale, dir]
  );

  return (
    <RTLContext.Provider value={value}>
      <div dir={dir} lang={locale} className={dir === 'rtl' ? 'rtl' : 'ltr'}>
        {children}
      </div>
    </RTLContext.Provider>
  );
}

export function useRTL(): RTLContextValue {
  const context = React.useContext(RTLContext);
  if (!context) {
    throw new Error('useRTL must be used within an RTLProvider');
  }
  return context;
}

export function useLocale(): SupportedLocale {
  return useRTL().locale;
}

export function useDir(): 'ltr' | 'rtl' {
  return useRTL().dir;
}

export function useIsRtl(): boolean {
  return useRTL().isRtl;
}

// Component that renders different children based on direction
interface DirectionalProps {
  ltr?: React.ReactNode;
  rtl?: React.ReactNode;
  children?: React.ReactNode;
}

export function Directional({ ltr, rtl, children }: DirectionalProps) {
  const { isRtl } = useRTL();
  if (isRtl && rtl !== undefined) return <>{rtl}</>;
  if (!isRtl && ltr !== undefined) return <>{ltr}</>;
  return <>{children}</>;
}

// Mirror component for icons/images
interface MirrorProps {
  children: React.ReactNode;
  condition?: boolean;
}

export function Mirror({ children, condition }: MirrorProps) {
  const { isRtl } = useRTL();
  const shouldMirror = condition ?? isRtl;

  return (
    <span
      style={{
        display: 'inline-block',
        transform: shouldMirror ? 'scaleX(-1)' : 'scaleX(1)',
      }}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}

// Logical CSS property helpers
export function logicalStart<T extends string>(property: T, value: string): Record<T, string> {
  const { isRtl } = useRTL();
  if (!isRtl) return { [property]: value } as Record<T, string>;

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
  };

  const logicalProp = logicalMap[property];
  return { [logicalProp || property]: value } as Record<T, string>;
}

// Hook for logical styles
export function useLogicalStyles(styles: Record<string, string>): React.CSSProperties {
  const { isRtl } = useRTL();
  if (!isRtl) return styles as React.CSSProperties;

  const logicalMap: Record<string, string> = {
    marginLeft: 'marginInlineStart',
    marginRight: 'marginInlineEnd',
    paddingLeft: 'paddingInlineStart',
    paddingRight: 'paddingInlineEnd',
    borderLeft: 'borderInlineStart',
    borderRight: 'borderInlineEnd',
    borderTopLeftRadius: 'borderStartStartRadius',
    borderTopRightRadius: 'borderStartEndRadius',
    borderBottomLeftRadius: 'borderEndStartRadius',
    borderBottomRightRadius: 'borderEndEndRadius',
    left: 'insetInlineStart',
    right: 'insetInlineEnd',
    textAlign: 'start', // Will be handled by dir attribute
  };

  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(styles)) {
    const logicalKey = logicalMap[key];
    if (logicalKey) {
      result[logicalKey] = value;
    } else {
      result[key] = value;
    }
  }

  return result as React.CSSProperties;
}

export { RTL_LOCALES, isRtl, getLocaleDirection };