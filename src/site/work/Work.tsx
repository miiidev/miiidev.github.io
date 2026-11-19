import { projects } from '../../data';
import { SectionHead } from '../SectionHead';
import { ProjectCard } from './ProjectCard';
import { ProjectDialog } from './ProjectDialog';
import { useProofRoute } from './proofRoute';

const slugs = projects.map((p) => p.slug);

export function Work() {
  const { slug, open, close } = useProofRoute(slugs);
  const active = projects.find((p) => p.slug === slug) ?? null;

  return (
    <section id="work" className="section" aria-labelledby="work-title" tabIndex={-1}>
      <div className="container">
        <SectionHead id="work" index="02" title="Selected work" />
        <ul className="projects">
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} onOpen={(s) => open(s as (typeof slugs)[number])} />
          ))}
        </ul>
      </div>
      <ProjectDialog project={active} onClose={close} />
    </section>
  );
}
