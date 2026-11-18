import ExternalLink from '../../components/ExternalLink';
import SectionHeading from '../../components/SectionHeading';
import { projects, type Project } from '../../data';
import { asset } from '../../lib/asset';

const SHOT_WIDTH = 1440;
const SHOT_HEIGHT = 684;

const linkClass = 'inline-flex min-h-11 items-center font-semibold text-ink underline hover:text-ink-deep';

function ProjectEntry({ project }: { project: Project }) {
  return (
    <article className="grid gap-6 border-t border-lead py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10">
      <div>
        <h3 className="text-3xl font-extrabold tracking-[-0.02em] text-lead sm:text-4xl">{project.title}</h3>
        <p className="mt-3 max-w-[48ch] text-lg leading-relaxed">{project.description}</p>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-lead-soft">
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-x-6">
          {project.repo && (
            <ExternalLink href={project.repo} srLabel={`Source code for ${project.title}`} className={linkClass}>
              Source
            </ExternalLink>
          )}
          {project.demo && (
            <ExternalLink href={project.demo} srLabel={`Live site for ${project.title}`} className={linkClass}>
              Live site
            </ExternalLink>
          )}
        </div>
      </div>
      {project.image && (
        <img
          src={asset(project.image)}
          alt={`${project.title} screenshot`}
          width={SHOT_WIDTH}
          height={SHOT_HEIGHT}
          loading="lazy"
          decoding="async"
          className="h-auto w-full border border-lead bg-paper"
        />
      )}
    </article>
  );
}

export default function Work() {
  return (
    <section id="work" tabIndex={-1} aria-labelledby="work-heading" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <SectionHeading section="work" />
      {projects.map((project) => (
        <ProjectEntry key={project.id} project={project} />
      ))}
    </section>
  );
}
