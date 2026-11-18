import { motion } from 'framer-motion';
import { personalInfo } from '../data';
import { heroContainerVariants, heroItemVariants } from '../utils/animations';
import LazyImage from './LazyImage';

export default function HeroSection() {
  return (
    <motion.header
      id="hero"
      variants={heroContainerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1, margin: '-100px' }}
      className="relative flex items-center py-16 sm:py-20"
    >
      <div aria-hidden="true" className="absolute inset-0 hero-grid pointer-events-none" />
      <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center w-full max-w-5xl">
        <motion.div variants={heroItemVariants} className="order-2 lg:order-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-4 font-mono text-sm text-muted">
            <span>
              ~/miiidev $
              <span className="cursor-block" aria-hidden="true" />
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-accent/10 text-accent px-3 py-1 text-xs font-bold">
              <span className="status-dot h-1.5 w-1.5 rounded-sm bg-accent" aria-hidden="true" />
              all systems go
            </span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[0.95] text-copy">
            Hey, I&apos;m miii<span className="text-accent">dev</span>
          </h1>

          <p className="mt-4 text-lg sm:text-xl text-muted max-w-2xl leading-relaxed">
            {personalInfo.bio}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#work"
              className="inline-flex items-center min-h-11 px-6 rounded-sm bg-accent text-canvas font-bold text-sm transition-all hover:opacity-90 hover:shadow-[0_0_24px_var(--color-glow)]"
            >
              View my work
            </a>
            <a
              href="#contact"
              className="inline-flex items-center min-h-11 px-6 rounded-sm bg-surface border border-edge text-copy font-bold text-sm transition-all hover:border-accent hover:shadow-[0_0_16px_var(--color-glow-soft)]"
            >
              Say hello
            </a>
          </div>

          <div className="mt-8 flex flex-wrap gap-2 font-mono text-xs text-dim">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-sm bg-accent" aria-hidden="true" />
              Malaysia
            </span>
            <span aria-hidden="true">·</span>
            <a href={personalInfo.socials.github} target="_blank" rel="noreferrer" className="hover:text-accent transition-colors">
              github.com/miiidev
            </a>
            <span aria-hidden="true">·</span>
            <a href={`mailto:${personalInfo.socials.email}`} className="hover:text-accent transition-colors">
              {personalInfo.socials.email}
            </a>
          </div>
        </motion.div>

        <motion.div variants={heroItemVariants} className="order-1 lg:order-2 w-full max-w-[280px] sm:max-w-sm mx-auto lg:mx-0 lg:ml-auto">
          <div className="rounded-lg overflow-hidden border border-edge card-shadow">
            <LazyImage
              src="/assets/profile-image.jpeg"
              alt={personalInfo.name}
              className="w-full aspect-square"
              imgClassName="object-cover w-full h-full"
              loading="eager"
              fetchPriority="high"
              decoding="sync"
            />
          </div>
        </motion.div>
      </div>
    </motion.header>
  );
}
