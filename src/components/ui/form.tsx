import { Controller, FormProvider, type ControllerProps, type FieldPath, type FieldValues, type UseFormReturn } from 'react-hook-form';
import { forwardRef, type HTMLAttributes, type LabelHTMLAttributes, type ReactNode } from 'react';
import { Label } from '@radix-ui/react-label';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '../../lib/utils';

/** Exposes React Hook Form's provider as the shadcn Form component. */
export function Form<TFieldValues extends FieldValues>(props: UseFormReturn<TFieldValues> & { children: ReactNode }) {
  return <FormProvider {...props}>{props.children}</FormProvider>;
}

/** Exposes the typed React Hook Form controller as the shadcn FormField component. */
export function FormField<TFieldValues extends FieldValues, TName extends FieldPath<TFieldValues>>(props: ControllerProps<TFieldValues, TName>) {
  return <Controller {...props} />;
}

/** Groups a label, control, and validation message in one field row. */
export const FormItem = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function FormItem({ className, ...props }, ref) {
  return <div ref={ref} className={cn('ui-form-item', className)} {...props} />;
});

/** Renders an accessible form label. */
export const FormLabel = forwardRef<HTMLLabelElement, LabelHTMLAttributes<HTMLLabelElement>>(function FormLabel({ className, ...props }, ref) {
  return <Label ref={ref} className={cn('ui-form-label', className)} {...props} />;
});

/** Provides the as-child slot used to attach field semantics to form controls. */
export const FormControl = Slot;

/** Renders supporting copy beneath a form control. */
export function FormDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('ui-form-description', className)} {...props} />;
}

/** Renders a concise validation message beneath a form control. */
export function FormMessage({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p role="alert" className={cn('ui-form-message', className)} {...props} />;
}
