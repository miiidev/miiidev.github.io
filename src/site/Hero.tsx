import { personalInfo } from '../data';
import { asset } from '../lib/asset';
import { useMagnetic } from '../motion/useMagnetic';
import { featuredProject, heroLead } from './content';
import { HeroGeometricRig } from './MotionRigs';
import { openProof, proofHash } from './work/proofRoute';

export function Hero() {
  const workBtn = useMagnetic<HTMLAnchorElement>({ strength: 0.22, radius: 95 });
  const talkBtn = useMagnetic<HTMLAnchorElement>({ strength: 0.18, radius: 90 });

  return (
    <section id="top" className="hero" aria-labelledby="top-title" tabIndex={-1}>
      <div className="hero-bento container">
        <div className="hero-pitch-tile">
          <div className="hero-copy">
            <p className="hero-status">
              <span className="status-dot" aria-hidden="true" />
              {personalInfo.status} · {personalInfo.location}
            </p>
            <h1 id="top-title" className="hero-name">
              {personalInfo.name}
            </h1>
            <p className="hero-role">Practical AI, computer-vision &amp; security software</p>
            <p className="hero-lead">{heroLead}</p>
            <div className="hero-actions">
              <a ref={workBtn} className="btn btn-solid" href="#work">
                Explore work
              </a>
              <a ref={talkBtn} className="btn btn-flat" href="#contact">
                Let’s talk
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
              <span className="featured-tag">Featured project · {featuredProject.state}</span>
              <span className="featured-title">
                {featuredProject.title}: {featuredProject.description.replace(/\.$/, '')}
              </span>
              <span className="featured-fact">{featuredProject.keyFact}</span>
              <span className="featured-arrow" aria-hidden="true">
                →
              </span>
            </a>
          </div>
          <HeroGeometricRig />
        </div>

        <div className="hero-side-column">
          <div className="hero-portrait-tile">
            <div className="hero-portrait">
              <img src={asset('/assets/profile-avatar.jpeg')} alt="" width={1035} height={1280} fetchPriority="high" />
            </div>
            <div className="hero-status-card">
              <span className="hero-status-role">{personalInfo.role}</span>
              <span className="hero-status-metric">4.00 CGPA · CFS IIUM</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
