import type { CSSProperties } from 'react';
import { personalInfo, type SkillGroup } from '../data';
import { useReveal } from '../motion/useReveal';
import { SectionHead } from './SectionHead';

function GroupCard({ group, index }: { group: SkillGroup; index: number }) {
  const ref = useReveal<HTMLLIElement>({ delay: index * 0.08 });
  return (
    <li ref={ref} className="tool-group">
      <h3 className="tool-title">{group.domain}</h3>
      <p className="tool-count">
        {group.items.length} {group.items.length === 1 ? 'tool' : 'tools'}
      </p>
      <ul className="chips">
        {group.items.map((s) => (
          <li key={s.name} className="chip" style={{ '--chip': s.color } as CSSProperties}>
            <span className="chip-dot" aria-hidden="true" />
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
        <SectionHead id="toolkit" index="03" title="Toolkit">
          What I build with.
        </SectionHead>
        <ul className="tool-groups">
          {personalInfo.skills.map((g, i) => (
            <GroupCard key={g.domain} group={g} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
