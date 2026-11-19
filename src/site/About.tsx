import { personalInfo } from '../data';
import { WordReveal } from '../motion/WordReveal';
import { milestones } from './content';
import { SectionHead } from './SectionHead';
import { Timeline } from './Timeline';

const MILESTONES = milestones();

export function About() {
  return (
    <section id="about" className="section section-alt" aria-labelledby="about-title" tabIndex={-1}>
      <div className="container">
        <SectionHead id="about" index="01" title="About">
          Software that sees, learns and holds up.
        </SectionHead>
        <WordReveal className="about-statement" text={personalInfo.bio} />
        <h3 className="timeline-heading">Milestones</h3>
        <Timeline facts={MILESTONES} />
      </div>
    </section>
  );
}
