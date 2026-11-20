import type { ReactNode } from 'react';
import { useReveal } from '../motion/useReveal';

interface SectionHeadProps {
  id: string;
  title: string;
  children?: ReactNode;
}

/**
 * A section's title, revealed as one block. With a written headline (children), the section's name
 * sits above it as a quiet label; without one, the name is the headline and no label repeats it.
 */
export function SectionHead({ id, title, children }: SectionHeadProps) {
  const ref = useReveal<HTMLElement>();
  return (
    <header ref={ref} className="section-head">
      {children && <p className="eyebrow">{title}</p>}
      <h2 id={`${id}-title`} className="section-title">
        {children ?? title}
      </h2>
    </header>
  );
}
