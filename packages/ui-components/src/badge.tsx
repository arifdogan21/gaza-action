/**
 * Badge Component
 * Status indicators, labels, tags
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './utils';

const badgeVariants = cva(
  cn(
    'inline-flex items-center',
    'font-medium',
    'rounded-full',
    'transition-colors',
    'duration-150'
  ),
  {
    variants: {
      variant: {
        default: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
        primary: 'bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400',
        success: 'bg-success-100 text-success-700 dark:bg-success-900/30 dark:text-success-400',
        warning: 'bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-400',
        danger: 'bg-danger-100 text-danger-700 dark:bg-danger-900/30 dark:text-danger-400',
        info: 'bg-info-100 text-info-700 dark:bg-info-900/30 dark:text-info-400',
        outline: 'border-2 border-current bg-transparent',
        ghost: 'bg-transparent text-current',
      },
      size: {
        default: 'px-2.5 py-0.5 text-xs',
        sm: 'px-2 py-0 text-[10px]',
        lg: 'px-3 py-1 text-sm',
        xl: 'px-4 py-1.5 text-base',
      },
      dot: {
        true: 'relative pl-5 before:content-[""] before:absolute before:w-1.5 before:h-1.5 before:rounded-full before:start-1.5 before:top-1/2 before:-translate-y-1/2 before:bg-current',
        false: '',
      },
      removable: {
        true: 'pr-6',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      dot: false,
      removable: false,
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  onRemove?: () => void;
  removable?: boolean;
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size, dot, removable, onRemove, children, ...props }, ref) => {
    const handleRemove = (e: React.MouseEvent) => {
      e.stopPropagation();
      onRemove?.();
    };

    return (
      <span
        ref={ref}
        className={cn(badgeVariants({ variant, size, dot, removable }), className)}
        {...props}
      >
        {children}
        {removable && (
          <button
            type="button"
            onClick={handleRemove}
            className={cn(
              'absolute end-1 top-1/2 -translate-y-1/2',
              'w-4 h-4',
              'rounded-full',
              'flex items-center justify-center',
              'hover:bg-black/10 dark:hover:bg-white/10',
              'transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current'
            )}
            aria-label="Remove"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
              <path d="M1 1L9 9M9 1L1 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </span>
    );
  }
);
Badge.displayName = 'Badge';

// Status badge with semantic colors
interface StatusBadgeProps {
  status: 'active' | 'pending' | 'completed' | 'cancelled' | 'draft' | 'archived' | 'live' | 'ended';
  size?: 'sm' | 'default' | 'lg';
  dot?: boolean;
}

const StatusBadge = ({ status, size = 'default', dot = true }: StatusBadgeProps) => {
  const statusConfig = {
    active: { label: 'Active', variant: 'success' as const },
    live: { label: 'Live', variant: 'danger' as const },
    pending: { label: 'Pending', variant: 'warning' as const },
    completed: { label: 'Completed', variant: 'primary' as const },
    ended: { label: 'Ended', variant: 'default' as const },
    cancelled: { label: 'Cancelled', variant: 'danger' as const },
    draft: { label: 'Draft', variant: 'ghost' as const },
    archived: { label: 'Archived', variant: 'outline' as const },
  };

  const config = statusConfig[status] || { label: status, variant: 'default' as const };

  return (
    <Badge variant={config.variant} size={size} dot={dot}>
      {config.label}
    </Badge>
  );
};

// Action type badge
interface ActionTypeBadgeProps {
  type: 'Campaign' | 'Petition' | 'Boycott' | 'Event' | 'Alert' | 'Resource' | 'Organization' | 'Need';
  size?: 'sm' | 'default' | 'lg';
}

const ActionTypeBadge = ({ type, size = 'default' }: ActionTypeBadgeProps) => {
  const typeConfig = {
    Campaign: { label: 'Campaign', variant: 'primary' as const, icon: '📢' },
    Petition: { label: 'Petition', variant: 'success' as const, icon: '✍️' },
    Boycott: { label: 'Boycott', variant: 'danger' as const, icon: '🚫' },
    Event: { label: 'Event', variant: 'info' as const, icon: '📅' },
    Alert: { label: 'Alert', variant: 'warning' as const, icon: '⚠️' },
    Resource: { label: 'Resource', variant: 'default' as const, icon: '📚' },
    Organization: { label: 'Organization', variant: 'outline' as const, icon: '🏢' },
    Need: { label: 'Need', variant: 'destructive' as const, icon: '🆘' },
  };

  const config = typeConfig[type] || { label: type, variant: 'default' as const, icon: '' };

  return (
    <Badge variant={config.variant} size={size} className="gap-1">
      <span aria-hidden="true">{config.icon}</span>
      {config.label}
    </Badge>
  );
};

export { Badge, badgeVariants, StatusBadge, ActionTypeBadge };