import SetLine from '../press/SetLine';
import { getSection, type SectionId } from '../lib/sections';

interface SectionHeadingProps {
  section: Exclude<SectionId, 'hero'>;
}

/** A section's h2, set from sorts as it arrives. The real text is always the accessible name. */
export default function SectionHeading({ section }: SectionHeadingProps) {
  return (
    <SetLine
      as="h2"
      id={`${section}-heading`}
      text={getSection(section).title}
      className="mb-10 text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-lead"
    />
  );
}
