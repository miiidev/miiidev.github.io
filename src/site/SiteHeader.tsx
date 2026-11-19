import { personalInfo } from '../data';
import { ScrollProgress } from '../motion/ScrollProgress';
import { NAV } from './content';

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#top" aria-label={`${personalInfo.name}, back to top`}>
          <span className="brand-mark" aria-hidden="true" />
          {personalInfo.handle}
        </a>
        <nav aria-label="Primary">
          <ul className="nav">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href}>{n.label}</a>
              </li>
            ))}
            <li>
              <a className="nav-pill" href="resume/">
                Résumé
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <ScrollProgress />
    </header>
  );
}
