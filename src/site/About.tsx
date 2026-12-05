import { achievements, experience, githubFallback, personalInfo } from '../data';
import { WordReveal } from '../motion/WordReveal';
import { educationMilestones, formatPeriod } from './content';
import { SectionHead } from './SectionHead';
import { Timeline } from './Timeline';

const EDUCATION = educationMilestones();

export function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title" tabIndex={-1}>
      <div className="container about-grid">
        <div className="about-bio-card">
          <SectionHead id="about" title="About">
            Software that sees, learns and holds up
          </SectionHead>
          <WordReveal className="about-statement" text={personalInfo.bio} />
          <div className="about-quick-facts">
            <div className="quick-fact-tile">
              <span className="quick-fact-num">{githubFallback.publicRepos}+</span>
              <span className="quick-fact-label">Public GitHub repos</span>
            </div>
            <div className="quick-fact-tile">
              <span className="quick-fact-num">4.00</span>
              <span className="quick-fact-label">Foundation CGPA · IIUM</span>
            </div>
          </div>
        </div>

        <div className="about-details-col">
          <div className="about-block">
            <h3 className="about-block-heading">Experience &amp; achievements</h3>
            <ul className="experience-list" aria-label="Experience and achievements">
              {experience.map((item) => (
                <li key={`${item.period}-${item.title}`} className="exp-card" data-kind="experience">
                  <div className="exp-meta">
                    <span className="exp-badge">Experience</span>
                    <span className="exp-period">{formatPeriod(item.period)}</span>
                  </div>
                  <h4 className="exp-title">
                    {item.title}
                    {item.org ? ` · ${item.org}` : ''}
                  </h4>
                  <p className="exp-desc">{item.description}</p>
                  {item.tags.length > 0 && (
                    <ul className="tags" aria-label="Skills used">
                      {item.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
              {achievements.map((item) => (
                <li key={`${item.year}-${item.title}`} className="exp-card" data-kind="achievement">
                  <div className="exp-meta">
                    <span className="exp-badge exp-badge-award">Achievement</span>
                    <span className="exp-period">{item.year}</span>
                  </div>
                  <h4 className="exp-title">{item.title}</h4>
                  <p className="exp-desc">{item.description}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="about-block">
            <h3 className="about-block-heading">Education</h3>
            <Timeline facts={EDUCATION} label="Milestones: education" />
          </div>
        </div>
      </div>
    </section>
  );
}
