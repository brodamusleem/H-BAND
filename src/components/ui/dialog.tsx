import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

/** Exposes the accessible dialog root. */
export const Dialog = DialogPrimitive.Root;
/** Exposes a dialog opener. */
export const DialogTrigger = DialogPrimitive.Trigger;
/** Exposes the controlled/uncontrolled dialog portal. */
export const DialogPortal = DialogPrimitive.Portal;
/** Exposes a dialog close action. */
export const DialogClose = DialogPrimitive.Close;

/** Renders the dimmed backdrop behind a modal dialog. */
export const DialogOverlay = forwardRef<ElementRef<typeof DialogPrimitive.Overlay>, ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>>(function DialogOverlay({ className, ...props }, ref) {
  return <DialogPrimitive.Overlay ref={ref} className={cn('ui-dialog-overlay', className)} {...props} />;
});

/** Renders a centred, labelled modal with an accessible close control. */
export const DialogContent = forwardRef<ElementRef<typeof DialogPrimitive.Content>, ComponentPropsWithoutRef<typeof DialogPrimitive.Content>>(function DialogContent({ className, children, ...props }, ref) {
  return <DialogPortal><DialogOverlay /><DialogPrimitive.Content ref={ref} className={cn('ui-dialog-content', className)} {...props}>{children}<DialogPrimitive.Close className="ui-dialog-close" aria-label="Close dialog"><X size={18} /></DialogPrimitive.Close></DialogPrimitive.Content></DialogPortal>;
});

/** Renders the heading and description area in a dialog. */
export function DialogHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('ui-dialog-header', className)} {...props} />;
}

/** Renders the action area at the bottom of a dialog. */
export function DialogFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('ui-dialog-footer', className)} {...props} />;
}

/** Renders the accessible title announced by assistive technology. */
export const DialogTitle = forwardRef<ElementRef<typeof DialogPrimitive.Title>, ComponentPropsWithoutRef<typeof DialogPrimitive.Title>>(function DialogTitle({ className, ...props }, ref) {
  return <DialogPrimitive.Title ref={ref} className={cn('ui-dialog-title', className)} {...props} />;
});

/** Renders supporting copy announced with the dialog title. */
export const DialogDescription = forwardRef<ElementRef<typeof DialogPrimitive.Description>, ComponentPropsWithoutRef<typeof DialogPrimitive.Description>>(function DialogDescription({ className, ...props }, ref) {
  return <DialogPrimitive.Description ref={ref} className={cn('ui-dialog-description', className)} {...props} />;
});
