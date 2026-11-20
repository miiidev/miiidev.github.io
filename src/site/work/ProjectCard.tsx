import type { Project } from '../../data';
import { asset } from '../../lib/asset';
import { useParallax } from '../../motion/useParallax';
import { useReveal } from '../../motion/useReveal';

interface ProjectCardProps {
  project: Project;
  index: number;
  onOpen: (slug: string) => void;
}

/** "offline tool" → "Offline tool": sentence case, set in code rather than with text-transform. */
const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** One project as a flat card: a neutral panel with the screenshot drifting inside, and the summary. */
export function ProjectCard({ project: p, index, onOpen }: ProjectCardProps) {
  const card = useReveal<HTMLLIElement>();
  const shot = useParallax<HTMLImageElement>(-0.06, 20);

  return (
    <li ref={card} className="project-card" data-flip={index % 2 === 1 || undefined}>
      <div className="project-panel">
        {p.image && <img ref={shot} className="project-shot" src={asset(p.image)} alt="" loading="lazy" width={1440} height={684} />}
      </div>
      <div className="project-body">
        <p className="project-meta">
          <span>{String(index + 1).padStart(2, '0')}</span>
          <span>{p.year}</span>
          <span className={`state state-${p.state.replace(' ', '-')}`}>{sentence(p.state)}</span>
        </p>
        <h3 className="project-name">
          {/* The whole card is the target; the button keeps one tab stop and a real name. */}
          <button type="button" className="project-open" onClick={() => onOpen(p.slug)} aria-haspopup="dialog">
            {p.title}
          </button>
        </h3>
        <p className="project-summary">{p.description}</p>
        <p className="project-fact">{p.keyFact}</p>
        <ul className="tags" aria-label="Built with">
          {p.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <span className="project-more" aria-hidden="true">
          Read the case study <span className="arrow">→</span>
        </span>
      </div>
    </li>
  );
}
