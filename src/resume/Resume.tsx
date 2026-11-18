import type { ReactNode } from 'react';
import { achievements, education, experience, personalInfo, projects } from '../data';
import { asset } from '../lib/asset';
import { detailLines, displayUrl } from './format';

const link = 'text-ink underline hover:text-ink-deep';

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="resume-section mt-8 border-t border-lead pt-4">
      <h2 id={id} className="text-xl font-extrabold text-lead">
        {title}
      </h2>
      <div className="mt-3 grid gap-4">{children}</div>
    </section>
  );
}

function Entry({ title, meta, org, children }: { title: string; meta: string; org?: string; children?: ReactNode }) {
  return (
    <article className="resume-entry">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-base font-bold text-lead">{title}</h3>
        <p className="tabular text-sm text-lead-soft">{meta}</p>
      </div>
      {org && <p className="text-sm text-lead-soft">{org}</p>}
      {children}
    </article>
  );
}

function Lines({ text }: { text: string }) {
  const lines = detailLines(text);
  if (!lines.length) return null;
  return (
    <ul className="mt-1 list-disc pl-5 text-sm leading-relaxed">
      {lines.map((line, i) => (
        <li key={`${i}-${line}`}>{line}</li>
      ))}
    </ul>
  );
}

function Header() {
  const { name, role, location, socials } = personalInfo;
  return (
    <header>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-[-0.02em] text-lead">{name}</h1>
          <p className="mt-1 text-lg font-semibold text-lead">{role}</p>
        </div>
        <div className="flex gap-4 text-sm font-semibold print:hidden">
          <a href={asset('')} className={`${link} inline-flex min-h-11 items-center`}>
            Portfolio
          </a>
          <button type="button" onClick={() => window.print()} className="min-h-11 bg-ink px-4 text-paper hover:bg-ink-deep">
            Print or save as PDF
          </button>
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <li>{location}</li>
        <li>
          <a href={`mailto:${socials.email}`} className={link}>
            {socials.email}
          </a>
        </li>
        <li>
          <a href={socials.github} className={link}>
            {displayUrl(socials.github)}
          </a>
        </li>
        <li>
          <a href="https://miiidev.github.io/" className={link}>
            miiidev.github.io
          </a>
        </li>
      </ul>
    </header>
  );
}

/** The résumé: the same data as the portfolio, as a plain one-column sheet that prints cleanly. */
export default function Resume() {
  return (
    <main className="resume-sheet mx-auto my-0 max-w-[52rem] border-lead bg-paper px-5 py-8 sm:my-10 sm:border sm:px-12 sm:py-12">
      <Header />
      <Section id="profile" title="Profile">
        <p className="max-w-[70ch] text-sm leading-relaxed">{personalInfo.bio}</p>
      </Section>
      <Section id="education" title="Education">
        {education.map((item) => (
          <Entry key={item.title} title={item.title} meta={item.period} org={item.org}>
            <Lines text={item.description} />
          </Entry>
        ))}
      </Section>
      <Section id="experience" title="Experience">
        {experience.map((item) => (
          <Entry key={item.title} title={item.title} meta={item.period} org={item.org}>
            <Lines text={item.description} />
          </Entry>
        ))}
      </Section>
      <Section id="projects" title="Projects">
        {projects.map((project) => (
          <Entry key={project.slug} title={project.title} meta={project.year}>
            <p className="mt-1 text-sm leading-relaxed">{project.description}</p>
            <p className="mt-1 text-sm text-lead-soft">{project.tags.join(', ')}</p>
            <p className="mt-1 flex flex-wrap gap-x-4 text-sm">
              {[project.demo, project.repo].filter((url): url is string => !!url).map((url) => (
                <a key={url} href={url} className={link}>
                  {displayUrl(url)}
                </a>
              ))}
            </p>
          </Entry>
        ))}
      </Section>
      <Section id="achievements" title="Achievements">
        {achievements.map((item) => (
          <Entry key={item.title} title={item.title} meta={item.year}>
            <Lines text={item.description} />
          </Entry>
        ))}
      </Section>
      <Section id="skills" title="Skills">
        <dl className="grid gap-1 text-sm">
          {personalInfo.skills.map((group) => (
            <div key={group.domain} className="flex flex-wrap gap-x-2">
              <dt className="font-bold">{group.domain}:</dt>
              <dd>{group.items.map((s) => s.name).join(', ')}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </main>
  );
}
