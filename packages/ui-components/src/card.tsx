/**
 * Card Component
 * Flexible, accessible card layouts
 */

import * as React from 'react';
import { cn } from './utils';

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-xl',
        'bg-white',
        'dark:bg-gray-900',
        'shadow-sm',
        'border',
        'border-gray-200',
        'dark:border-gray-700',
        'overflow-hidden',
        className
      )}
      {...props}
    />
  )
);
Card.displayName = 'Card';

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('px-6 py-4 border-b border-gray-200 dark:border-gray-700', className)}
      {...props}
    />
  )
);
CardHeader.displayName = 'CardHeader';

const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn('text-xl font-semibold text-gray-900 dark:text-white', className)}
      {...props}
    />
  )
);
CardTitle.displayName = 'CardTitle';

const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn('mt-1 text-sm text-gray-500 dark:text-gray-400', className)}
      {...props}
    />
  )
);
CardDescription.displayName = 'CardDescription';

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('px-6 py-4', className)}
      {...props}
    />
  )
);
CardContent.displayName = 'CardContent';

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center gap-3', className)}
      {...props}
    />
  )
);
CardFooter.displayName = 'CardFooter';

// Action Card variant for campaigns, petitions, etc.
interface ActionCardProps {
  title: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  badge?: string;
  badgeVariant?: 'default' | 'destructive' | 'success' | 'warning' | 'info';
  footer?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  locale?: string;
  rtl?: boolean;
}

const ActionCard = React.forwardRef<HTMLAnchorElement | HTMLButtonElement, ActionCardProps>(
  (
    {
      title,
      description,
      image,
      imageAlt,
      badge,
      badgeVariant = 'default',
      footer,
      href,
      onClick,
      locale,
      rtl = false,
      ...props
    },
    ref
  ) => {
    const isLink = !!href;
    const Comp = isLink ? 'a' : 'button';

    const badgeStyles = {
      default: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
      destructive: 'bg-danger-100 text-danger-700 dark:bg-danger-900/30 dark:text-danger-400',
      success: 'bg-success-100 text-success-700 dark:bg-success-900/30 dark:text-success-400',
      warning: 'bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-400',
      info: 'bg-info-100 text-info-700 dark:bg-info-900/30 dark:text-info-400',
    };

    return (
      <Card ref={ref as any} {...props} className={cn('group h-full transition-all duration-200 hover:shadow-md', props.className)}>
        {image && (
          <div className="relative h-48 overflow-hidden">
            <img
              src={image}
              alt={imageAlt || title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
            {badge && (
              <div className="absolute top-3 start-3">
                <span className={cn('px-2 py-1 text-xs font-medium rounded-full', badgeStyles[badgeVariant])}>
                  {badge}
                </span>
              </div>
            )}
          </div>
        )}
        <CardContent className="flex flex-col flex-1">
          <CardHeader className="pb-2">
            <CardTitle className="line-clamp-2">{title}</CardTitle>
          </CardHeader>
          {description && (
            <CardDescription className="flex-1 line-clamp-3">{description}</CardDescription>
          )}
        </CardContent>
        {footer && (
          <CardFooter className="pt-0">
            {footer}
          </CardFooter>
        )}
      </Card>
    );
  }
);
ActionCard.displayName = 'ActionCard';

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, ActionCard };