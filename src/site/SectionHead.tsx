import type { ReactNode } from 'react';
import { useReveal } from '../motion/useReveal';

interface SectionHeadProps {
  id: string;
  index: string;
  title: string;
  children?: ReactNode;
}

/** A section's numbered eyebrow, title and optional lede, revealed as one block. */
export function SectionHead({ id, index, title, children }: SectionHeadProps) {
  const ref = useReveal<HTMLElement>();
  return (
    <header ref={ref} className="section-head">
      <p className="eyebrow">
        <span className="eyebrow-index">{index}</span>
        {title}
      </p>
      <h2 id={`${id}-title`} className="section-title">
        {children ?? title}
      </h2>
    </header>
  );
}
