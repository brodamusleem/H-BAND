import * as DialogPrimitive from '@radix-ui/react-dialog';
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from 'react';
import { cn } from '../../lib/utils';
import { Dialog, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './dialog';

/** Exposes the accessible sheet root. */
export const Sheet = Dialog;
/** Exposes a sheet opener. */
export const SheetTrigger = DialogTrigger;
/** Exposes a sheet close action. */
export const SheetClose = DialogClose;
/** Renders the heading region of a sheet. */
export const SheetHeader = DialogHeader;
/** Renders the action region of a sheet. */
export const SheetFooter = DialogFooter;
/** Renders the accessible sheet title. */
export const SheetTitle = DialogTitle;
/** Renders the accessible sheet description. */
export const SheetDescription = DialogDescription;

/** Renders an accessible edge panel on the selected side of the viewport. */
export const SheetContent = forwardRef<ElementRef<typeof DialogPrimitive.Content>, ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { side?: 'top' | 'right' | 'bottom' | 'left' }>(function SheetContent({ className, side = 'right', ...props }, ref) {
  return <DialogPrimitive.Portal><DialogPrimitive.Overlay className="ui-dialog-overlay" /><DialogPrimitive.Content ref={ref} className={cn('ui-sheet-content', `ui-sheet-${side}`, className)} {...props} /></DialogPrimitive.Portal>;
});
