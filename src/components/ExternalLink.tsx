import type { AnchorHTMLAttributes } from 'react';

interface ExternalLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'target' | 'rel' | 'aria-label' | 'children'> {
  href: string;
  /** Visible link text. */
  children: string;
  /** Fuller text for screen readers when the visible text is too short out of context (e.g. "Source"). */
  srLabel?: string;
}

/**
 * Off-site link: new tab, no referrer or opener leak, and screen readers are told it opens a tab.
 * The spoken name lives in a single text node, so browsers never pad it with stray spaces
 * (Chromium inserts one before an absolutely positioned span).
 */
export default function ExternalLink({ href, children, srLabel, ...rest }: ExternalLinkProps) {
  return (
    <a href={href} target="_blank" rel="noreferrer noopener" {...rest}>
      <span aria-hidden="true">{children}</span>
      <span className="sr-only">{`${srLabel ?? children}, opens in a new tab`}</span>
    </a>
  );
}
