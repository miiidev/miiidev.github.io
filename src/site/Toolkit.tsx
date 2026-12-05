import { githubFallback, personalInfo, type SkillGroup } from '../data';
import { useReveal } from '../motion/useReveal';
import { SectionHead } from './SectionHead';

const DOMAIN_ACCENTS = ['#e4e4e7', '#e4e4e7', '#e4e4e7'];

function GroupCard({ group, index }: { group: SkillGroup; index: number }) {
  const ref = useReveal<HTMLLIElement>({ delay: index * 0.08 });
  const accent = DOMAIN_ACCENTS[index % DOMAIN_ACCENTS.length];

  return (
    <li ref={ref} className="tool-group">
      <div className="tool-group-head">
        <h3 className="tool-title" style={{ color: accent }}>
          {String(index + 1).padStart(2, '0')} · {group.domain}
        </h3>
        <p className="tool-count">
          {group.items.length} {group.items.length === 1 ? 'tool' : 'tools'}
        </p>
      </div>
      <ul className="chips">
        {group.items.map((s) => (
          <li key={s.name} className="chip">
            {s.name}
          </li>
        ))}
      </ul>
    </li>
  );
}

export function Toolkit() {
  return (
    <section id="toolkit" className="section" aria-labelledby="toolkit-title" tabIndex={-1}>
      <div className="container">
        <div className="toolkit-panel">
          <div className="toolkit-header">
            <SectionHead id="toolkit" title="Interactive spring-physics tray">
              What I build with
            </SectionHead>
            <p className="toolkit-github-meta">
              GITHUB // {githubFallback.publicRepos} PUBLIC REPOS · {githubFallback.topLanguages.join(', ').toUpperCase()}
            </p>
          </div>
          <ul className="tool-groups">
            {personalInfo.skills.map((g, i) => (
              <GroupCard key={g.domain} group={g} index={i} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
