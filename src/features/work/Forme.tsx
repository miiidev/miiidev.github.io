import type { CSSProperties } from 'react';
import type { Project } from '../../data';
import { asset } from '../../lib/asset';

const SHOT = { width: 1440, height: 684 };

interface FormeProps {
  project: Project;
  /** The proof sheet hands its view-transition name to the dialog while the proof is open. */
  isOpen: boolean;
  onOpen: (slug: string) => void;
}

/**
 * One project as a forme on the bed. Scrolling plays drop (parts fall into the chase), lock
 * (quoins tighten), ink (a roller passes, colour arrives) and pull (the proof sheet peels up).
 * The motion is CSS scroll-driven (src/styles/work.css); without support, or with reduced motion,
 * the forme is shown finished. The proof sheet carries the readable summary and the action.
 */
export default function Forme({ project, isOpen, onOpen }: FormeProps) {
  const titleId = `${project.slug}-title`;
  const sheetStyle = { viewTransitionName: isOpen ? 'none' : `proof-${project.slug}` } as CSSProperties;

  return (
    <article className="forme" aria-labelledby={titleId} data-forme={project.slug}>
      <div className="forme-pin">
        <div className="forme-bed">
          <div className="chase">
            <span className="quoin quoin--left" aria-hidden="true" />
            <span className="quoin quoin--right" aria-hidden="true" />
            {project.image && (
              <div className="forme-shot part">
                <img
                  src={asset(project.image)}
                  alt={`${project.title} screenshot`}
                  width={SHOT.width}
                  height={SHOT.height}
                  loading="lazy"
                  decoding="async"
                />
                <span className="ink-cover" aria-hidden="true">
                  <img src={asset(project.image)} alt="" width={SHOT.width} height={SHOT.height} loading="lazy" decoding="async" />
                </span>
              </div>
            )}
            <span className="forme-roller" aria-hidden="true" />
          </div>
          <p className="annotation annotation--state part" aria-hidden="true">
            <span className="leader" />
            {project.state}
          </p>
          <p className="annotation annotation--stack part" aria-hidden="true">
            <span className="leader" />
            {project.tags.join(' · ')}
          </p>
        </div>

        <div className="proof-sheet" style={sheetStyle}>
          <p className="tabular text-sm font-medium text-lead-soft">
            {project.year} · {project.state}
          </p>
          <h3 id={titleId} className="forme-title part mt-2 text-3xl font-extrabold tracking-[-0.025em] sm:text-5xl">
            {project.title}
          </h3>
          <p className="mt-4 max-w-[46ch] text-lg leading-relaxed">{project.description}</p>
          <p className="forme-fact mt-6 font-display text-2xl font-bold text-ink">{project.keyFact}</p>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-lead-soft">
            {project.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
          <div className="mt-6">
            <button
              type="button"
              data-cursor="pull"
              aria-label={`Read the proof: ${project.title}`}
              onClick={() => onOpen(project.slug)}
              className="inline-flex min-h-11 items-center bg-ink px-5 font-semibold text-paper transition-colors duration-150 hover:bg-ink-deep"
            >
              Read the proof
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
