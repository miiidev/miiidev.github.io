import { Fragment, type CSSProperties } from 'react';
import { useReveal } from './reveal';
import { placeSorts, tiltFor, toSorts } from './sorts';

type HeadingTag = 'h1' | 'h2' | 'h3';

interface SetLineProps {
  as: HeadingTag;
  text: string;
  id?: string;
  className?: string;
}

/**
 * A heading set from sorts: letters drop into place and lock (the LOCK spring, published as
 * --lock-ease) when the heading arrives on screen. The real text stays the accessible name; the
 * sorts are decorative. Words never break apart.
 */
export default function SetLine({ as: Tag, text, id, className = '' }: SetLineProps) {
  const [ref, state] = useReveal<HTMLHeadingElement>();
  const words = placeSorts(toSorts(text));

  return (
    <Tag ref={ref} id={id} className={`set-line ${className}`.trim()} data-state={state}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((sorts, w) => (
          <Fragment key={w}>
            <span data-word className="inline-block whitespace-nowrap">
              {sorts.map(({ char, index }) => (
                <span key={index} data-sort className="sort" style={{ '--i': index, '--w': w, '--tilt': tiltFor(index) } as CSSProperties}>
                  {char}
                </span>
              ))}
            </span>
            {w < words.length - 1 && ' '}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
