import { personalInfo } from '../data';
import { asset } from '../lib/asset';
import { featuredProject, heroLead } from './content';
import { openProof, proofHash } from './work/proofRoute';

export function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="top-title" tabIndex={-1}>
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="hero-status">
            <span className="status-dot" aria-hidden="true" />
            {personalInfo.status}
          </p>
          <h1 id="top-title" className="hero-name">
            {personalInfo.name}
          </h1>
          <p className="hero-role">{personalInfo.role}</p>
          <p className="hero-lead">{heroLead}</p>
          <div className="hero-actions">
            <a className="btn btn-solid" href="#work">
              See my work
            </a>
            <a className="btn btn-flat" href="#contact">
              Contact me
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
            <span className="featured-tag">Featured project</span>
            <span className="featured-title">
              {featuredProject.title}: {featuredProject.description.replace(/\.$/, '')}
            </span>
            <span className="featured-fact">{featuredProject.keyFact}</span>
            <span className="featured-arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>
        <div className="hero-portrait">
          <img src={asset('/assets/profile-avatar.webp')} alt="" width={480} height={480} fetchPriority="high" />
        </div>
      </div>
    </section>
  );
}
