import { personalInfo } from '../data';
import { useTheme } from '../lib/theme';
import { useActiveSection } from '../motion/useActiveSection';
import { useMagnetic } from '../motion/useMagnetic';
import { NAV } from './content';

const SECTION_IDS = ['about', 'work', 'toolkit', 'contact'] as const;

export function SiteHeader() {
  const { theme, toggle } = useTheme();
  const activeSection = useActiveSection(SECTION_IDS);
  const magneticCta = useMagnetic<HTMLAnchorElement>({ strength: 0.2, radius: 80 });

  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#top" aria-label={`${personalInfo.name}, back to top`}>
          <span>{personalInfo.handle}</span>
        </a>

        <nav className="primary-nav" aria-label="Primary">
          <ul className="nav">
            {NAV.map((n) => {
              const id = n.href.slice(1);
              const isActive = activeSection === id;
              return (
                <li key={n.href}>
                  <a
                    href={n.href}
                    aria-current={isActive ? 'location' : undefined}
                    data-active={isActive || undefined}
                  >
                    {n.label}
                  </a>
                </li>
              );
            })}
            <li>
              <a className="nav-pill" href="resume/">
                Résumé
              </a>
            </li>
          </ul>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggle}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            aria-pressed={theme === 'dark'}
          >
            {theme === 'dark' ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M12 2V4M12 20V22M4.93 4.93L6.34 6.34M17.66 17.66L19.07 19.07M2 12H4M20 12H22M4.93 19.07L6.34 17.66M17.66 6.34L19.07 4.93"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
            <span className="theme-toggle-label">{theme === 'dark' ? 'Dark' : 'Light'}</span>
          </button>
          <a ref={magneticCta} className="btn btn-solid btn-sm header-cta-desktop" href="#contact">
            Let’s talk
          </a>
        </div>
      </div>
    </header>
  );
}
