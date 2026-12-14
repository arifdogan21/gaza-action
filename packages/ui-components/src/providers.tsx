/**
 * Provider Components
 * Theme, Toast, Tooltip, etc.
 */

'use client';

import * as React from 'react';
import { TooltipProvider } from '@radix-ui/react-tooltip';
import { ToastProvider, ToastViewport } from '@radix-ui/react-toast';
import { DialogProvider } from '@radix-ui/react-dialog';
import { DropdownMenuProvider } from '@radix-ui/react-dropdown-menu';
import { SelectProvider } from '@radix-ui/react-select';
import { PopoverProvider } from '@radix-ui/react-popover';
import { RTLProvider, type SupportedLocale } from './rtl';

// Theme context
type Theme = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}

export function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'gaza-action:theme',
}: ThemeProviderProps) {
  const [theme, setTheme] = React.useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem(storageKey) as Theme) || defaultTheme;
    }
    return defaultTheme;
  });

  const [resolvedTheme, setResolvedTheme] = React.useState<'light' | 'dark'>('light');

  React.useEffect(() => {
    const root = document.documentElement;
    let resolved: 'light' | 'dark';

    if (theme === 'system') {
      resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } else {
      resolved = theme;
    }

    setResolvedTheme(resolved);
    root.classList.remove('light', 'dark');
    root.classList.add(resolved);
  }, [theme]);

  React.useEffect(() => {
    localStorage.setItem(storageKey, theme);
  }, [theme, storageKey]);

  React.useEffect(() => {
    if (theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      const resolved = e.matches ? 'dark' : 'light';
      setResolvedTheme(resolved);
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(resolved);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  const value = React.useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// Combined providers wrapper
interface ProvidersProps {
  children: React.ReactNode;
  locale: SupportedLocale;
  theme?: Theme;
}

export function Providers({ children, locale, theme = 'system' }: ProvidersProps) {
  return (
    <ThemeProvider defaultTheme={theme}>
      <RTLProvider locale={locale}>
        <TooltipProvider delayDuration={200}>
          <ToastProvider>
            <DialogProvider>
              <DropdownMenuProvider>
                <SelectProvider>
                  <PopoverProvider>
                    {children}
                    <ToastViewport className="fixed bottom-4 end-4 z-50 w-80 gap-2 p-2 rtl:origin-right" />
                  </PopoverProvider>
                </SelectProvider>
              </DropdownMenuProvider>
            </DialogProvider>
          </ToastProvider>
        </TooltipProvider>
      </RTLProvider>
    </ThemeProvider>
  );
}

// Portal for modals, toasts, etc.
export function Portal({ children }: { children: React.ReactNode }) {
  if (typeof window === 'undefined') return null;
  return React.createPortal(children, document.body);
}