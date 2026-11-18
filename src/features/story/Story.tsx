import SectionHeading from '../../components/SectionHeading';
import { achievements, education, experience } from '../../data';

interface Line {
  when: string;
  title: string;
  detail?: string;
  note?: string;
}

const groups: readonly { heading: string; lines: readonly Line[] }[] = [
  {
    heading: 'Education',
    lines: education.map((e) => ({ when: e.period, title: e.title, detail: e.org, note: e.description })),
  },
  {
    heading: 'Experience',
    lines: experience.map((e) => ({ when: e.period, title: e.title, detail: e.org, note: e.description })),
  },
  {
    heading: 'Recognition',
    lines: achievements.map((a) => ({ when: a.year, title: a.title, note: a.description })),
  },
];

/** Strips the leading bullet some data entries carry, so notes read as plain text. */
const cleanNote = (note?: string) => note?.replace(/^•\s*/, '').trim() || undefined;

function GalleyLine({ line }: { line: Line }) {
  const note = cleanNote(line.note);
  return (
    <li className="grid gap-1 border-t border-rule py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-8">
      <p className="tabular text-sm font-medium text-lead-soft">{line.when}</p>
      <div>
        <p className="text-lg font-bold text-lead">{line.title}</p>
        {line.detail && <p className="text-lead-soft">{line.detail}</p>}
        {note && <p className="mt-1 max-w-[65ch] leading-relaxed">{note}</p>}
      </div>
    </li>
  );
}

export default function Story() {
  return (
    <section id="story" tabIndex={-1} aria-labelledby="story-heading" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <SectionHeading section="story" />
      <div className="grid gap-14">
        {groups.map((group) => (
          <div key={group.heading}>
            <h3 className="mb-2 text-xl font-extrabold text-lead">{group.heading}</h3>
            <ol>
              {group.lines.map((line) => (
                <GalleyLine key={`${line.when}-${line.title}`} line={line} />
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
