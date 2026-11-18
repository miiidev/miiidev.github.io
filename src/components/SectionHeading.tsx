import { getSection, type SectionId } from '../lib/sections';

interface SectionHeadingProps {
  section: Exclude<SectionId, 'hero'>;
}

/** A section's h2. Phase 2 sets it letter by letter; the real text is always the accessible name. */
export default function SectionHeading({ section }: SectionHeadingProps) {
  return (
    <h2 id={`${section}-heading`} className="mb-10 text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-lead">
      {getSection(section).title}
    </h2>
  );
}
