import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge class names, letting later Tailwind classes win. Used by the Aceternity components. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
