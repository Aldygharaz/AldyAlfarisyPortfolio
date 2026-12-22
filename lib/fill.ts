/** Di luar i18n.ts supaya komponen klien tidak ikut membawa seluruh kamus. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}
