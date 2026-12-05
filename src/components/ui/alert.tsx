import { forwardRef, type HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const alertVariants = cva('ui-alert', { variants: { variant: { default: 'ui-alert-default', destructive: 'ui-alert-destructive', warning: 'ui-alert-warning', success: 'ui-alert-success' } }, defaultVariants: { variant: 'default' } });

/** Renders a semantic message panel for errors, warnings, or confirmations. */
export const Alert = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>>(function Alert({ className, variant, ...props }, ref) {
  return <div ref={ref} role={variant === 'destructive' ? 'alert' : 'status'} className={cn(alertVariants({ variant }), className)} {...props} />;
});

/** Renders the heading of a semantic alert panel. */
export function AlertTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h5 className={cn('ui-alert-title', className)} {...props} />;
}

/** Renders explanatory copy inside an alert panel. */
export function AlertDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('ui-alert-description', className)} {...props} />;
}
