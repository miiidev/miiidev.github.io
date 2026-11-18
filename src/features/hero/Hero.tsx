import { personalInfo } from '../../data';

const action =
  'inline-flex min-h-11 items-center px-5 text-base font-semibold transition-colors duration-150';

/** Phase 1: the composed result. Phase 3 sets the name from sorts in a composing stick. */
export default function Hero() {
  return (
    <header id="hero" tabIndex={-1} className="mx-auto max-w-6xl px-5 pb-12 pt-16 sm:px-8 md:pb-24 md:pt-28">
      <h1 className="font-extrabold leading-[0.9] tracking-[-0.035em] text-ink text-[clamp(3rem,10vw,6rem)]">
        {personalInfo.name}
      </h1>
      <p className="mt-5 font-display text-2xl font-bold text-lead sm:text-3xl">{personalInfo.role}</p>
      <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-lead">{personalInfo.bio}</p>
      <p className="tabular mt-6 text-sm font-medium text-lead-soft">{personalInfo.status}</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <a href="#work" className={`${action} bg-ink text-paper hover:bg-ink-deep`}>
          See the work
        </a>
        <a href="#contact" className={`${action} border border-lead text-lead hover:border-ink hover:text-ink`}>
          Get in touch
        </a>
      </div>
    </header>
  );
}
