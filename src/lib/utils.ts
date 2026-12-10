import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Mergea clases de Tailwind resolviendo conflictos (la última gana).
 * Es el `utils` que apunta `components.json`. Nunca concatenar strings a mano.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
