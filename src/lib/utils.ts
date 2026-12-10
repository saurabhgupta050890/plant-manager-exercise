export { cn } from "cn";

export function normalizePath(path: string): string {
  const trimmed = path.trim();
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.length > 1 ? withLeading.replace(/\/+$/, "") : withLeading;
}

/** Compares two strings using case-insensitive natural numeric ordering. */
export function defaultTextSort(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

/** Compares two numbers in ascending order. */
export function defaultNumberSort(a: number, b: number): number {
  return a - b;
}
