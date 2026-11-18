import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView, type PanInfo } from 'framer-motion';
import ProjectCard from './ProjectCard';
import MobileCardStack from './MobileCardStack';
import { projects, personalInfo } from '../data';
import { fadeRightConfig } from '../utils/animations';
import SectionHeading from './SectionHeading';

export default function ProjectsSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);
  const [showSwipeHint, setShowSwipeHint] = useState(false);
  const [hasShownHint, setHasShownHint] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { amount: 0.3, once: false });

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (isInView && isMobile && !hasShownHint) {
      setShowSwipeHint(true);
      setHasShownHint(true);
    }
  }, [isInView, isMobile, hasShownHint]);

  useEffect(() => {
    if (!showSwipeHint) return;
    const t = setTimeout(() => setShowSwipeHint(false), 5000);
    return () => clearTimeout(t);
  }, [showSwipeHint]);

  useEffect(() => {
    if (currentIndex !== 0) setShowSwipeHint(false);
  }, [currentIndex]);

  const offset = isMobile ? 60 : 100;
  const farOffset = isMobile ? 100 : 300;

  const nextProject = () => {
    setCurrentIndex((prev) => (prev + 1) % projects.length);
  };

  const prevProject = () => {
    setCurrentIndex((prev) => (prev - 1 + projects.length) % projects.length);
  };

  const getPosition = (index: number) => {
    const diff = index - currentIndex;
    const length = projects.length;

    let normalizedDiff = diff;
    if (diff < -Math.floor(length / 2)) normalizedDiff += length;
    if (diff > Math.floor(length / 2)) normalizedDiff -= length;

    return normalizedDiff;
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 50;
    const velocity = info.velocity.x;
    const offsetDrag = info.offset.x;

    if (offsetDrag < -threshold || velocity < -500) {
      nextProject();
    } else if (offsetDrag > threshold || velocity > 500) {
      prevProject();
    }
  };

  return (
    <motion.section ref={sectionRef as unknown as React.RefObject<HTMLDivElement>} id="work" {...fadeRightConfig} className="flex flex-col justify-center py-12">
      <div className="flex items-center justify-between mb-1">
        <SectionHeading>Projects</SectionHeading>
      </div>

      {isMobile ? (
        <div className="relative w-full h-[450px] mt-1">
          <MobileCardStack
            projects={projects}
            currentIndex={currentIndex}
            onIndexChange={setCurrentIndex}
            sensitivity={100}
          />
          <AnimatePresence>
            {showSwipeHint && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.3 }}
                className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 rounded-sm bg-surface border border-edge px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider text-dim shadow-sm"
                aria-hidden="true"
              >
                <span className="h-1.5 w-1.5 rounded-sm bg-accent animate-pulse" />
                swipe
                <span className="text-accent">→</span>
                <span className="ml-1 inline-block w-[0.6em] h-[1em] bg-accent/70" style={{ animation: 'cursor-blink 1s step-end infinite' }} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <div className="relative mt-1">
          <motion.div
            className="relative w-full min-h-[560px] overflow-clip"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            dragDirectionLock
            onDragEnd={handleDragEnd}
            style={{ touchAction: 'pan-y' }}
          >
            {projects.map((project, index) => {
              const pos = getPosition(index);
              const abs = Math.abs(pos);

              return (
                <motion.div
                  key={project.id}
                  className="absolute"
                  style={{
                    left: '50%',
                    top: '50%',
                    width: 'min(100%, 680px)',
                    zIndex: pos === 0 ? 3 : abs === 1 ? 2 : 1,
                    pointerEvents: pos === 0 ? 'auto' : 'none',
                  }}
                  animate={{
                    x: pos === 0 ? 0 : pos === -1 ? -offset : pos === 1 ? offset : pos < 0 ? -farOffset : farOffset,
                    scale: pos === 0 ? 1 : abs === 1 ? 0.9 : 0.78,
                    opacity: abs <= 1 ? (pos === 0 ? 1 : 0.4) : 0,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 250,
                    damping: 28,
                    mass: 0.8,
                  }}
                >
                  <div style={{ transform: 'translate(-50%, -50%)' }}>
                    <ProjectCard project={project} isCenter={pos === 0} glow="full" />
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
          <button
            onClick={prevProject}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center min-h-11 min-w-11 rounded-sm bg-surface border border-edge card-shadow text-muted hover:text-copy hover:border-accent hover:shadow-[0_0_16px_var(--color-glow-soft)] transition-all"
            aria-label="Previous"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <button
            onClick={nextProject}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center min-h-11 min-w-11 rounded-sm bg-surface border border-edge card-shadow text-muted hover:text-copy hover:border-accent hover:shadow-[0_0_16px_var(--color-glow-soft)] transition-all"
            aria-label="Next"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>
      )}

      <div className="mt-4 flex justify-center">
        <a
          href={personalInfo.socials.github}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 min-h-11 px-4 text-sm font-bold text-dim hover:text-accent transition-colors"
        >
          More on GitHub
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
        </a>
      </div>
    </motion.section>
  );
}