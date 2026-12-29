export type ClassValue = string | { readonly value: string | undefined } | false | null | undefined;

export function cn(...inputs: ClassValue[]): string {
  return inputs
    .map((x) => (x && typeof x === "object" ? x.value : x))
    .filter(Boolean)
    .join(" ");
}
