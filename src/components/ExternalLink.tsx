import type { AnchorHTMLAttributes, ReactNode } from 'react';

interface ExternalLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'target' | 'rel' | 'aria-label'> {
  href: string;
  /** Visible link text. */
  children: ReactNode;
  /** Full text for screen readers when the visible text is too short out of context (e.g. "Source"). */
  srLabel?: string;
}

/**
 * Off-site link: new tab, no referrer or opener leak, and screen readers are told it opens a tab.
 * Hidden text starts with punctuation so the name never depends on whitespace between spans.
 */
export default function ExternalLink({ href, children, srLabel, ...rest }: ExternalLinkProps) {
  return (
    <a href={href} target="_blank" rel="noreferrer noopener" {...rest}>
      {srLabel ? (
        <>
          <span aria-hidden="true">{children}</span>
          <span className="sr-only">{srLabel}</span>
        </>
      ) : (
        children
      )}
      <span className="sr-only">, opens in a new tab</span>
    </a>
  );
}
