import SectionHeading from '../../components/SectionHeading';
import { projects } from '../../data';
import Forme from './Forme';
import ProofDialog from './ProofDialog';
import { withViewTransition } from './gestures';
import { useProofRoute } from './proofRoute';

const slugs = projects.map((p) => p.slug);

/** Work: each project a forme that is set, locked, inked and pulled as you scroll; opens as a proof. */
export default function Work() {
  const route = useProofRoute(slugs);
  const open = (slug: string) => withViewTransition(() => route.open(slug));
  const close = () => withViewTransition(() => route.close());
  const openProject = projects.find((p) => p.slug === route.slug) ?? null;

  return (
    <section id="work" tabIndex={-1} aria-labelledby="work-heading" className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8">
      <SectionHeading section="work" />
      {projects.map((project) => (
        <Forme key={project.slug} project={project} isOpen={route.slug === project.slug} onOpen={open} />
      ))}
      <ProofDialog project={openProject} onClose={close} />
    </section>
  );
}
