import { useEffect, useRef } from 'react';
import type { Project } from '../../data';
import { asset } from '../../lib/asset';
import { getEngine, lockScroll } from '../../motion/engine';
import { RikuganPipelineGraphic } from '../MotionRigs';

interface ProjectDialogProps {
  project: Project | null;
  onClose: () => void;
}

const STUDY: { key: 'problem' | 'approach' | 'result' | 'limits'; label: string; index: string; tint: string }[] = [
  { key: 'problem', label: 'Problem', index: '01', tint: 'canvas' },
  { key: 'approach', label: 'Approach', index: '02', tint: 'sky' },
  { key: 'result', label: 'Result', index: '03', tint: 'mint' },
  { key: 'limits', label: 'Honest limits', index: '04', tint: 'indigo' },
];

export function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOnBackdrop = useRef(false);
  const openerScrollY = useRef<number | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (project && !dialog.open) {
      openerScrollY.current = window.scrollY;
      dialog.showModal();
    }
    if (!project && dialog.open) {
      const targetY = openerScrollY.current;
      openerScrollY.current = null;
      dialog.close();
      if (targetY !== null) {
        const restore = () => {
          if (Math.abs(window.scrollY - targetY) > 2) {
            window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
            getEngine()?.getLenis()?.scrollTo(targetY, { immediate: true });
          }
        };
        restore();
        requestAnimationFrame(restore);
        window.setTimeout(restore, 60);
      }
    }
    lockScroll(!!project);
  }, [project]);

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="project-title"
      data-lenis-prevent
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
          <div className="sheet-handle" aria-hidden="true" />

          <div className="sheet-topbar">
            <p className="sheet-route-pill">
              <span className="sheet-dot" aria-hidden="true" />
              #work/{project.slug} · {project.year} · {project.state}
            </p>
            <button type="button" className="sheet-close" onClick={onClose}>
              Close
            </button>
          </div>

          <header className="sheet-head">
            <h2 id="project-title" className="sheet-title">
              {project.title}
            </h2>
            <p className="sheet-desc">{project.description}</p>
          </header>

          {project.slug === 'rikugan' && <RikuganPipelineGraphic />}

          {project.image && (
            <img
              className="sheet-image"
              src={asset(project.image)}
              alt={`${project.title} screenshot`}
              loading="lazy"
              width={1440}
              height={684}
            />
          )}

          <dl className="study">
            {STUDY.map(({ key, label, index, tint }) => (
              <div key={key} className="study-card" data-tint={tint}>
                <dt>
                  {index} · {label}
                </dt>
                <dd>{project.caseStudy[key]}</dd>
              </div>
            ))}
            {project.caseStudy.role && (
              <div className="study-card" data-tint="canvas">
                <dt>05 · Role</dt>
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
