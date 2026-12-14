/**
 * Button Component
 * Accessible, RTL-aware, multiple variants
 */

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './utils';

const buttonVariants = cva(
  cn(
    'inline-flex items-center justify-center',
    'font-medium',
    'rounded-lg',
    'transition-colors',
    'duration-200',
    'focus-visible:outline-none',
    'focus-visible:ring-2',
    'focus-visible:ring-brand-500',
    'focus-visible:ring-offset-2',
    'disabled:opacity-50',
    'disabled:cursor-not-allowed',
    'active:scale-[0.98]'
  ),
  {
    variants: {
      variant: {
        default: cn(
          'bg-brand-500',
          'text-white',
          'hover:bg-brand-600',
          'active:bg-brand-700',
          'focus-visible:ring-brand-500'
        ),
        destructive: cn(
          'bg-danger-500',
          'text-white',
          'hover:bg-danger-600',
          'active:bg-danger-700',
          'focus-visible:ring-danger-500'
        ),
        outline: cn(
          'border-2',
          'border-brand-500',
          'text-brand-500',
          'bg-transparent',
          'hover:bg-brand-50',
          'active:bg-brand-100',
          'dark:hover:bg-brand-900/30',
          'dark:active:bg-brand-900/50'
        ),
        secondary: cn(
          'bg-gray-100',
          'text-gray-900',
          'hover:bg-gray-200',
          'active:bg-gray-300',
          'dark:bg-gray-800',
          'dark:text-gray-100',
          'dark:hover:bg-gray-700',
          'dark:active:bg-gray-600'
        ),
        ghost: cn(
          'text-gray-700',
          'hover:bg-gray-100',
          'active:bg-gray-200',
          'dark:text-gray-300',
          'dark:hover:bg-gray-800',
          'dark:active:bg-gray-700'
        ),
        link: cn(
          'text-brand-500',
          'underline-offset-4',
          'hover:underline',
          'active:text-brand-600'
        ),
        success: cn(
          'bg-success-500',
          'text-white',
          'hover:bg-success-600',
          'active:bg-success-700',
          'focus-visible:ring-success-500'
        ),
      },
      size: {
        default: cn('h-10', 'px-4', 'py-2', 'text-sm', 'gap-2'),
        sm: cn('h-8', 'px-3', 'py-1', 'text-xs', 'gap-1.5'),
        lg: cn('h-12', 'px-6', 'py-3', 'text-base', 'gap-2.5'),
        xl: cn('h-14', 'px-8', 'py-4', 'text-lg', 'gap-3'),
        icon: cn('h-10', 'w-10', 'p-0'),
        iconSm: cn('h-8', 'w-8', 'p-0'),
        iconLg: cn('h-12', 'w-12', 'p-0'),
      },
      fullWidth: {
        true: 'w-full',
        false: '',
      },
      loading: {
        true: 'relative pr-10',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      fullWidth: false,
      loading: false,
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  loadingText?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      loading,
      loadingText,
      icon,
      iconPosition = 'left',
      asChild = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : 'button';
    const isLoading = loading || disabled;

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, fullWidth, loading }), className)}
        ref={ref}
        disabled={isLoading || disabled}
        aria-busy={loading}
        aria-disabled={disabled}
        {...props}
      >
        {loading && (
          <svg
            className={cn(
              'animate-spin h-4 w-4',
              'absolute',
              iconPosition === 'left' ? 'left-3' : 'right-3'
            )}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {!loading && icon && iconPosition === 'left' && (
          <span className="flex-shrink-0" aria-hidden="true">{icon}</span>
        )}
        <span className={cn('flex items-center', loading && 'opacity-50')}>
          {loading && loadingText ? loadingText : children}
        </span>
        {!loading && icon && iconPosition === 'right' && (
          <span className="flex-shrink-0" aria-hidden="true">{icon}</span>
        )}
      </Comp>
    );
  }
);

Button.displayName = 'Button';

export { Button, buttonVariants };