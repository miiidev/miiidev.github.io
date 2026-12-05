import type { CSSProperties } from 'react';
import type { Project } from '../../data';
import { asset } from '../../lib/asset';

interface ProjectCardProps {
  project: Project;
  index: number;
  isActive?: boolean;
  onFocusSlide?: () => void;
  onOpen: (slug: string) => void;
}

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function ProjectCard({ project: p, index, isActive = true, onFocusSlide, onOpen }: ProjectCardProps) {
  return (
    <li
      className="project-card"
      style={{ '--card-index': index } as CSSProperties}
      data-active={isActive || undefined}
    >
      <div className="project-card-inner">
        <div className="project-panel">
          {p.image && (
            <img
              className="project-shot"
              src={asset(p.image)}
              alt=""
              loading="lazy"
              width={1440}
              height={684}
            />
          )}
        </div>

        <div className="project-body">
          <p className="project-meta">
            <span className="project-index">{String(index + 1).padStart(2, '0')}</span>
            <span className={`state state-${p.state.replace(' ', '-')}`}>● {sentence(p.state)}</span>
            <span>· {p.year}</span>
          </p>

          <h3 className="project-name">
            <button
              type="button"
              className="project-open"
              onClick={() => onOpen(p.slug)}
              onFocus={onFocusSlide}
              aria-haspopup="dialog"
            >
              {p.title}
            </button>
          </h3>

          <p className="project-summary">{p.description}</p>

          <p className="project-fact">
            <span className="project-fact-label">KEY FACT</span>
            <span>{p.keyFact}</span>
          </p>

          <ul className="tags" aria-label="Built with">
            {p.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>

          <div className="project-footer-cue" aria-hidden="true">
            <span className="project-pill-cta">
              Read case study <span className="arrow">→</span>
            </span>
            {p.demo && <span className="project-live-hint">{p.demo.replace(/^https?:\/\//, '')} ↗</span>}
          </div>
        </div>
      </div>
    </li>
  );
}
