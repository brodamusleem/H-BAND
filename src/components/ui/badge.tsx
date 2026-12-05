import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

const badgeVariants = cva('ui-badge', {
  variants: { variant: { default: 'ui-badge-neutral', normal: 'ui-badge-normal', warning: 'ui-badge-warning', critical: 'ui-badge-critical', neutral: 'ui-badge-neutral', outline: 'ui-badge-outline' } },
  defaultVariants: { variant: 'default' },
});

/** Renders a concise shadcn-style label with an H-Band health-status variant. */
export const Badge = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>>(function Badge({ className, variant, ...props }, ref) {
  return <span ref={ref} className={cn(badgeVariants({ variant }), className)} {...props} />;
});

export { badgeVariants };
