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

/** One set line (a slug) in the galley. */
function Slug({ line }: { line: Line }) {
  const note = cleanNote(line.note);
  return (
    <li data-slug={line.title} className="slug grid gap-1 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-8">
      <p className="tabular text-sm font-medium text-lead-soft">{line.when}</p>
      <div>
        <p className="text-lg font-bold text-lead">{line.title}</p>
        {line.detail && <p className="text-lead-soft">{line.detail}</p>}
        {note && <p className="mt-1 max-w-[65ch] leading-relaxed">{note}</p>}
      </div>
    </li>
  );
}

/**
 * Story: the lines of a life set into a galley. Each slug slides in and locks against the galley's
 * rail as it comes into view, and the rail takes ink as you read down. CSS scroll-driven only
 * (src/styles/story.css); finished without support or with reduced motion.
 */
export default function Story() {
  return (
    <section id="story" tabIndex={-1} aria-labelledby="story-heading" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <SectionHeading section="story" />
      <div className="galley">
        <span data-galley-rail aria-hidden="true" className="galley-rail">
          <span data-galley-ink className="galley-ink" />
        </span>
        <div className="grid gap-14">
          {groups.map((group) => (
            <div key={group.heading} data-galley-group>
              <h3 className="mb-2 text-xl font-extrabold text-lead">{group.heading}</h3>
              {/* role="list": Safari drops list semantics when list-style is none. */}
              <ol role="list">
                {group.lines.map((line) => (
                  <Slug key={`${line.when}-${line.title}`} line={line} />
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
