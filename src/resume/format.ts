/** A description's lines, without bullet marks ("• ", "- ") or blank lines. */
export function detailLines(description: string): string[] {
  return description
    .split('\n')
    .map((line) => line.trim().replace(/^[•\-–]\s*/, ''))
    .filter(Boolean);
}

/** A link as it reads on paper: no protocol, no "www.", no trailing slash. */
export function displayUrl(url: string): string {
  try {
    const { host, pathname } = new URL(url);
    return `${host.replace(/^www\./, '')}${pathname}`.replace(/\/+$/, '');
  } catch {
    return url;
  }
}
