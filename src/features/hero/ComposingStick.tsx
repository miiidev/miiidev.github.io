import { Fragment, useState, type CSSProperties } from 'react';
import { placeSorts, tiltFor, toSorts } from '../../press/sorts';
import { LOCK, springEasing } from '../../press/spring';
import { useTier } from '../../press/tier';
import { heroTimeline } from './timeline';

const LOCK_MS = springEasing(LOCK).durationMs;

/**
 * The hero name, set in a composing stick on load: the sorts drop in and lock (readable from the
 * first frame), the sliding knee closes the line, then a roller inks it in ultramarine. Pure CSS
 * keyframes, so it plays on first paint without waiting for any script chunk. Calm tier: printed.
 */
export default function ComposingStick({ text }: { text: string }) {
  const tier = useTier();
  // Decided on mount: motion can be switched off live, but a printed line never replays.
  const [playOnMount] = useState(() => tier !== 'calm');
  const play = playOnMount && tier !== 'calm';

  const words = placeSorts(toSorts(text));
  const count = words.reduce((n, w) => n + w.length, 0);
  const t = heroTimeline({ sorts: count, lockMs: LOCK_MS });

  const timing = {
    '--n': Math.max(count, 1),
    '--lock-dur': `${LOCK_MS}ms`,
    '--drop-stagger': `${t.dropStaggerMs}ms`,
    '--knee-delay': `${t.kneeDelayMs}ms`,
    '--ink-delay': `${t.inkDelayMs}ms`,
    '--ink-duration': `${t.inkDurationMs}ms`,
  } as CSSProperties;

  return (
    <div className="composing-stick" data-play={play} style={timing}>
      <h1 className="stick-line font-extrabold leading-[0.95] tracking-[-0.035em]">
        <span className="sr-only">{text}</span>
        <span aria-hidden="true" className="stick-sorts">
          {words.map((sorts, w) => (
            <Fragment key={w}>
              <span data-word className="stick-word">
                {sorts.map(({ char, index, inWord }) => (
                  <span
                    key={index}
                    data-sort
                    className="stick-sort"
                    style={{ '--i': index, '--in-word': inWord, '--tilt': tiltFor(index) } as CSSProperties}
                  >
                    {char}
                  </span>
                ))}
              </span>
              {w < words.length - 1 && ' '}
            </Fragment>
          ))}
        </span>
      </h1>
      <div aria-hidden="true" className="stick-frame">
        <span data-stick="rail" className="stick-rail" />
        <span data-stick="knee-fixed" className="stick-knee stick-knee--fixed" />
        <span data-stick="knee-slide" className="stick-knee stick-knee--slide" />
        <span className="stick-roller-track">
          <span data-stick="roller" className="stick-roller" />
        </span>
      </div>
    </div>
  );
}
