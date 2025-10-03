import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function hasCapital(str: string) {
  return /[A-Z]/.test(str);
}

export function hasSymbol(str: string) {
  return /[^a-zA-Z0-9\s]/.test(str);
}
