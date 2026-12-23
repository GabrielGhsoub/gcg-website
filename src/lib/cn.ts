import { clsx, type ClassValue } from 'clsx'

/**
 * Joins class names, leaving out the ones that are switched off. It does not settle conflicts:
 * never pass two classes for the same property (`px-4` and `px-6`), choose one of them.
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs)
}
