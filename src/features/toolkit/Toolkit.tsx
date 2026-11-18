import SectionHeading from '../../components/SectionHeading';
import { personalInfo } from '../../data';

/** Phase 1: the accessible list. Phase 6 adds the type-case toy beside it (decorative, aria-hidden). */
export default function Toolkit() {
  return (
    <section id="toolkit" tabIndex={-1} aria-labelledby="toolkit-heading" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <SectionHeading section="toolkit" />
      <div className="grid gap-10 md:grid-cols-3">
        {personalInfo.skills.map((group) => (
          <div key={group.domain} className="border-t border-lead pt-4">
            <h3 className="text-xl font-extrabold text-lead">{group.domain}</h3>
            <ul className="mt-3 grid gap-1 text-lg">
              {group.items.map((skill) => (
                <li key={skill.name}>{skill.name}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
