import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Combines conditional classes and resolves conflicting Tailwind utilities. */
export function cn(...values: ClassValue[]): string {
  return twMerge(clsx(values));
}
