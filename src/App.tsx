import { personalInfo } from './data';
import { useInitialHashScroll } from './lib/hashScroll';
import { Marquee } from './motion/Marquee';
import { useSmoothScroll } from './motion/engine';
import { About } from './site/About';
import { Contact } from './site/contact/Contact';
import { allSkills } from './site/content';
import { Hero } from './site/Hero';
import { SiteHeader } from './site/SiteHeader';
import { Toolkit } from './site/Toolkit';
import { Work } from './site/work/Work';

export default function App() {
  useSmoothScroll();
  useInitialHashScroll();

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Marquee label="Skills" className="skills-band">
          {allSkills.map((s) => (
            <span key={s} className="marquee-item">
              {s}
            </span>
          ))}
        </Marquee>
        <About />
        <Work />
        <Toolkit />
        <Contact />
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p>
            © {new Date().getFullYear()} {personalInfo.name}
          </p>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}
