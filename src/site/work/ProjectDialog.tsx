import { useEffect, useRef } from 'react';
import type { Project } from '../../data';
import { asset } from '../../lib/asset';
import { lockScroll } from '../../motion/engine';

interface ProjectDialogProps {
  project: Project | null;
  onClose: () => void;
}

const STUDY: { key: 'problem' | 'approach' | 'result' | 'limits'; label: string }[] = [
  { key: 'problem', label: 'Problem' },
  { key: 'approach', label: 'Approach' },
  { key: 'result', label: 'Result' },
  { key: 'limits', label: 'Limits' },
];

/** A project's case study in a native modal dialog: Escape, focus trapping and inertness for free. */
export function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  // Where the last press began: a text selection dragged out onto the backdrop must not close it.
  const pressedOnBackdrop = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (project && !dialog.open) dialog.showModal();
    if (!project && dialog.open) dialog.close();
    lockScroll(!!project);
  }, [project]);

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="project-title"
      // Lets the wheel scroll the case study while the page's inertia engine is stopped.
      data-lenis-prevent
      // Every close goes through the route exactly once: Escape is routed here instead of letting
      // the native close event fire onClose a second time (which would go back twice in history).
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && pressedOnBackdrop.current) onClose();
        pressedOnBackdrop.current = false;
      }}
    >
      {project && (
        <article className="sheet-body">
          <header className="sheet-head">
            <p className="eyebrow">
              {project.year} · {project.state.charAt(0).toUpperCase() + project.state.slice(1)}
            </p>
            <h2 id="project-title" className="sheet-title">
              {project.title}
            </h2>
            <p className="sheet-desc">{project.description}</p>
            <button type="button" className="sheet-close" onClick={onClose}>
              Close
            </button>
          </header>
          {project.image && <img className="sheet-image" src={asset(project.image)} alt={`${project.title} screenshot`} loading="lazy" width={1440} height={684} />}
          <dl className="study">
            {STUDY.map(({ key, label }) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{project.caseStudy[key]}</dd>
              </div>
            ))}
            {project.caseStudy.role && (
              <div>
                <dt>Role</dt>
                <dd>{project.caseStudy.role}</dd>
              </div>
            )}
          </dl>
          <ul className="tags" aria-label="Built with">
            {project.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="sheet-links">
            {project.demo && (
              <a className="btn btn-solid" href={project.demo} target="_blank" rel="noreferrer">
                Open the live site
              </a>
            )}
            {project.repo && (
              <a className="btn btn-flat" href={project.repo} target="_blank" rel="noreferrer">
                Source on GitHub
              </a>
            )}
          </p>
        </article>
      )}
    </dialog>
  );
}
