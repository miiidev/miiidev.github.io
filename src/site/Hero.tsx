import { personalInfo } from '../data';
import { asset } from '../lib/asset';
import { useMagnetic } from '../motion/useMagnetic';
import { useParallax } from '../motion/useParallax';
import { featuredProject, heroLead } from './content';
import { openProof, proofHash } from './work/proofRoute';

/** Flat shapes around the portrait, each drifting at its own depth. */
function HeroArt() {
  const disc = useParallax<HTMLSpanElement>(-0.18, 60);
  const block = useParallax<HTMLSpanElement>(0.12, 50);
  const dot = useParallax<HTMLSpanElement>(-0.32, 90);
  const portrait = useParallax<HTMLDivElement>(0.05, 24);

  return (
    <div className="hero-art" aria-hidden="true">
      <span ref={disc} className="shape shape-disc" />
      <span ref={block} className="shape shape-block" />
      <span ref={dot} className="shape shape-dot" />
      <div ref={portrait} className="hero-portrait">
        <img src={asset('/assets/profile-avatar.webp')} alt="" width={480} height={480} fetchPriority="high" />
      </div>
    </div>
  );
}

export function Hero() {
  const primary = useMagnetic<HTMLAnchorElement>();
  const secondary = useMagnetic<HTMLAnchorElement>(0.2);

  return (
    <section id="top" className="hero" aria-labelledby="top-title" tabIndex={-1}>
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="status-pill">
            <span className="status-dot" aria-hidden="true" />
            {personalInfo.status}
          </p>
          <h1 id="top-title" className="hero-name">
            {personalInfo.name}
          </h1>
          <p className="hero-role">{personalInfo.role}</p>
          <p className="hero-lead">{heroLead}</p>
          <div className="hero-actions">
            <a ref={primary} className="btn btn-solid" href="#work">
              See my work
            </a>
            <a ref={secondary} className="btn btn-flat" href="#contact">
              Get in touch
            </a>
          </div>
          <a
            className="featured"
            href={proofHash(featuredProject.slug)}
            onClick={(e) => {
              if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              openProof(featuredProject.slug);
            }}
          >
            <span className="featured-tag">Featured</span>
            <span className="featured-title">{featuredProject.title}</span>
            <span className="featured-desc">{featuredProject.description}</span>
            <span className="featured-arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>
        <HeroArt />
      </div>
    </section>
  );
}
