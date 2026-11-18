import { personalInfo } from '../../data';
import ComposingStick from './ComposingStick';

const action =
  'inline-flex min-h-11 items-center px-5 text-base font-semibold transition-colors duration-150';

/** The input: the name set in a composing stick, then who Ahmad is and where to go next. */
export default function Hero() {
  return (
    <header id="hero" tabIndex={-1} className="mx-auto max-w-6xl overflow-x-clip px-5 pb-12 pt-14 sm:px-8 md:pb-24 md:pt-24">
      <ComposingStick text={personalInfo.name} />
      <p className="mt-6 font-display text-2xl font-bold text-lead sm:text-3xl">{personalInfo.role}</p>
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
