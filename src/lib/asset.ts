/** Resolves a public asset path against the deploy base, so assets keep working if `base` changes. */
export function asset(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}
