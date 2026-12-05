import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

/** Displays a soft animated placeholder while vital or history data is loading. */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cn('ui-skeleton', className)} {...props} />;
}
