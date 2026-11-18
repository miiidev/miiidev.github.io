import { useActiveSection } from '../lib/activeSection';
import { navSections, sections } from '../lib/sections';
import { personalInfo } from '../data';

const [firstId, ...restIds] = sections.map((s) => s.id);
const sectionIds = [firstId, ...restIds] as const;

const linkBase =
  'inline-flex min-h-11 items-center px-3 text-sm font-semibold transition-colors duration-150';

function NavLinks({ active }: { active: string }) {
  return navSections.map(({ id, navLabel }) => {
    const current = active === id;
    return (
      <a
        key={id}
        href={`#${id}`}
        aria-current={current ? 'location' : undefined}
        className={`${linkBase} ${current ? 'text-ink underline decoration-2' : 'text-lead hover:text-ink'}`}
      >
        {navLabel}
      </a>
    );
  });
}

export default function SiteNav() {
  const active = useActiveSection(sectionIds);

  return (
    <>
      <nav
        aria-label="Primary"
        className="sticky top-0 z-40 hidden border-b border-lead bg-ground md:block"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-8">
          <a href="#hero" className={`${linkBase} -ml-3 font-display text-base font-extrabold text-lead`}>
            {personalInfo.name}
          </a>
          <div className="flex items-center gap-1">
            <NavLinks active={active} />
          </div>
        </div>
      </nav>

      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-lead bg-ground pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="flex items-center justify-around px-2">
          <NavLinks active={active} />
        </div>
      </nav>
    </>
  );
}
