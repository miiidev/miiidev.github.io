import { projects } from '../../data';
import { useScrollCarousel } from '../../motion/useScrollCarousel';
import { SectionHead } from '../SectionHead';
import { ProjectCard } from './ProjectCard';
import { ProjectDialog } from './ProjectDialog';
import { useProofRoute } from './proofRoute';

const slugs = projects.map((p) => p.slug);

export function Work() {
  const { slug, open, close } = useProofRoute(slugs);
  const active = projects.find((p) => p.slug === slug) ?? null;
  const { stackRef, trackRef, activeIndex, goTo } = useScrollCarousel(projects.length);

  return (
    <section id="work" className="section work-section" aria-labelledby="work-title" tabIndex={-1}>
      <div className="container work-stage-top">
        <SectionHead id="work" title="Selected work" />
        <div className="carousel-controls" aria-label="Project deck controls">
          <div className="carousel-tabs" role="tablist" aria-label="Jump to project">
            {projects.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                role="tab"
                aria-selected={i === activeIndex}
                className="carousel-tab"
                data-active={i === activeIndex || undefined}
                onClick={() => goTo(i)}
              >
                <span className="carousel-tab-num">{String(i + 1).padStart(2, '0')}</span>
                <span>{p.title}</span>
              </button>
            ))}
          </div>
          <div className="carousel-nav-btns">
            <button
              type="button"
              className="carousel-btn"
              onClick={() => goTo(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous project"
            >
              ↑
            </button>
            <button
              type="button"
              className="carousel-btn"
              onClick={() => goTo(activeIndex + 1)}
              disabled={activeIndex === projects.length - 1}
              aria-label="Next project"
            >
              ↓
            </button>
          </div>
        </div>
      </div>

      <div ref={stackRef} className="container work-cascade-wrap">
        <ul ref={trackRef} className="projects cascade-stack">
          {projects.map((p, i) => (
            <ProjectCard
              key={p.slug}
              project={p}
              index={i}
              isActive={i === activeIndex}
              onFocusSlide={() => goTo(i, { onlyIfVisible: true })}
              onOpen={(s) => open(s as (typeof slugs)[number])}
            />
          ))}
        </ul>
      </div>

      <ProjectDialog project={active} onClose={close} />
    </section>
  );
}
