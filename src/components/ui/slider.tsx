import * as SliderPrimitive from '@radix-ui/react-slider';
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from 'react';
import { cn } from '../../lib/utils';

/** Renders an accessible range slider with a generous touch target. */
export const Slider = forwardRef<ElementRef<typeof SliderPrimitive.Root>, ComponentPropsWithoutRef<typeof SliderPrimitive.Root>>(function Slider({ className, ...props }, ref) {
  return <SliderPrimitive.Root ref={ref} className={cn('ui-slider', className)} {...props}><SliderPrimitive.Track className="ui-slider-track"><SliderPrimitive.Range className="ui-slider-range" /></SliderPrimitive.Track><SliderPrimitive.Thumb className="ui-slider-thumb" aria-label={props['aria-label'] ?? 'Value'} /></SliderPrimitive.Root>;
});
