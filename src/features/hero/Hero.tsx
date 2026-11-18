import { personalInfo } from '../../data';
import ComposingStick from './ComposingStick';
import HeroArt from './HeroArt';
import { useScene3D } from '../../press/useScene3D';

const action =
  'inline-flex min-h-11 items-center px-5 text-base font-semibold transition-colors duration-150';

/**
 * The input: the name set in a composing stick across the top, then who Ahmad is and where to go.
 * On wide, capable desktops a 3D still life of the handle's type fills the space beside the text.
 */
export default function Hero() {
  // Two columns only when the still life is there; otherwise the text keeps the full width.
  const withArt = useScene3D();
  return (
    <header id="hero" tabIndex={-1} className="mx-auto max-w-6xl overflow-x-clip px-5 pb-12 pt-14 sm:px-8 md:pb-24 md:pt-24">
      <ComposingStick text={personalInfo.name} />
      <div className={withArt ? 'grid grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] items-center gap-12' : undefined}>
        <div>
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
        </div>
        <HeroArt handle={personalInfo.handle} />
      </div>
    </header>
  );
}
