import { Fragment, type CSSProperties } from 'react';
import { useReveal } from './reveal';
import { toSorts } from './sorts';

type HeadingTag = 'h1' | 'h2' | 'h3';

interface SetLineProps {
  as: HeadingTag;
  text: string;
  id?: string;
  className?: string;
}

/** A small, fixed tilt per sort (-4deg to 4deg), as if each was dropped by hand. */
const tiltFor = (index: number) => `${((index * 37) % 9) - 4}deg`;

/**
 * A heading set from sorts: letters drop into place and lock (the LOCK spring, published as
 * --lock-ease) when the heading arrives on screen. The real text stays the accessible name; the
 * sorts are decorative. Words never break apart.
 */
export default function SetLine({ as: Tag, text, id, className = '' }: SetLineProps) {
  const [ref, state] = useReveal<HTMLHeadingElement>();
  const words = toSorts(text);
  const starts = words.reduce<number[]>((acc, _w, w) => [...acc, w === 0 ? 0 : acc[w - 1] + words[w - 1].length], []);

  return (
    <Tag ref={ref} id={id} className={`set-line ${className}`.trim()} data-state={state}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((sorts, w) => (
          <Fragment key={w}>
            <span data-word className="inline-block whitespace-nowrap">
              {sorts.map((char, c) => {
                const i = starts[w] + c;
                return (
                  <span key={c} data-sort className="sort" style={{ '--i': i, '--w': w, '--tilt': tiltFor(i) } as CSSProperties}>
                    {char}
                  </span>
                );
              })}
            </span>
            {w < words.length - 1 && ' '}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
