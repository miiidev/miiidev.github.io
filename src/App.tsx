import { LazyMotion, MotionConfig } from 'framer-motion';
import SiteNav from './components/SiteNav';
import Hero from './features/hero/Hero';
import Work from './features/work/Work';
import Story from './features/story/Story';
import Toolkit from './features/toolkit/Toolkit';
import Contact from './features/contact/Contact';
import { useSmoothScroll } from './press/smoothScroll';
import PressCursor from './press/PressCursor';
import { useInitialHashScroll } from './lib/hashScroll';

const loadMotionFeatures = () => import('./press/motionFeatures').then((mod) => mod.default);

export default function App() {
  useSmoothScroll();
  useInitialHashScroll();

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:bg-paper focus:px-4 focus:font-semibold focus:text-ink"
        >
          Skip to content
        </a>
        <SiteNav />
        <main id="main" tabIndex={-1}>
          <Hero />
          <Work />
          <Story />
          <Toolkit />
          <Contact />
        </main>
        <PressCursor />
      </MotionConfig>
    </LazyMotion>
  );
}
