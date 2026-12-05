import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

/** Renders a white shadcn-style surface with the H-Band 20px radius. */
export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function Card({ className, ...props }, ref) {
  return <div ref={ref} className={cn('ui-card', className)} {...props} />;
});

/** Renders the padded heading region at the top of a health card. */
export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardHeader({ className, ...props }, ref) {
  return <div ref={ref} className={cn('ui-card-header', className)} {...props} />;
});

/** Renders a concise card title. */
export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(function CardTitle({ className, ...props }, ref) {
  return <h3 ref={ref} className={cn('ui-card-title', className)} {...props} />;
});

/** Renders supporting text beneath a card title. */
export const CardDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(function CardDescription({ className, ...props }, ref) {
  return <p ref={ref} className={cn('ui-card-description', className)} {...props} />;
});

/** Renders the padded main content region of a card. */
export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardContent({ className, ...props }, ref) {
  return <div ref={ref} className={cn('ui-card-content', className)} {...props} />;
});

/** Renders the optional footer region at the bottom of a card. */
export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardFooter({ className, ...props }, ref) {
  return <div ref={ref} className={cn('ui-card-footer', className)} {...props} />;
});
