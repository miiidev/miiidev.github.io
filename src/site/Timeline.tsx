import { useEffect, useRef } from 'react';
import { readEnvironment } from '../motion/environment';
import { scrollPosition, useEngine } from '../motion/engine';
import { runWhileVisible } from '../motion/ticking';
import { lineFill, reachedCount } from '../motion/timeline';
import { useReveal } from '../motion/useReveal';
import { formatPeriod, isOngoing, type Fact, type FactKind } from './content';

const KIND_LABEL: Record<FactKind, string> = {
  experience: 'Experience',
  education: 'Education',
  achievement: 'Achievement',
};

/** Where a milestone's node sits below the top of its row, in px (matches .milestone-node in CSS). */
const NODE_OFFSET = 30;

function Milestone({ fact, index }: { fact: Fact; index: number }) {
  // Desktop alternates sides: even rows hold their card on the left, so it slides in from the left.
  const card = useReveal<HTMLDivElement>({ direction: index % 2 === 0 ? 'right' : 'left', distance: 40 });
  const when = useReveal<HTMLParagraphElement>({ direction: 'none', delay: 0.12 });
  const ongoing = isOngoing(fact.period);

  return (
    <li className={`milestone kind-${fact.kind}`} data-side={index % 2 === 0 ? 'left' : 'right'} data-ongoing={ongoing || undefined}>
      <span className="milestone-node" aria-hidden="true" />
      <p ref={when} className="milestone-when">
        {formatPeriod(fact.period)}
      </p>
      <div ref={card} className="milestone-card">
        <p className="milestone-kind">
          {KIND_LABEL[fact.kind]}
          {ongoing && <span className="milestone-now">Ongoing</span>}
        </p>
        <h3 className="milestone-title">{fact.title}</h3>
        {fact.detail && <p className="milestone-detail">{fact.detail}</p>}
      </div>
    </li>
  );
}

/**
 * The milestones on a vertical line that draws itself as the reader scrolls, lighting each node as
 * the line reaches it. Drawn on ScrollCraft's ticker from the smoothed scroll; written to the DOM
 * directly (a CSS variable and a data attribute), so nothing re-renders. Reduced motion: drawn in full.
 */
export function Timeline({ facts }: { facts: Fact[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const engine = useEngine();

  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>('.milestone'));
    const draw = (fill: number, reached: number) => {
      list.style.setProperty('--fill', fill.toFixed(4));
      items.forEach((item, i) => item.toggleAttribute('data-reached', i < reached));
    };

    if (readEnvironment().reducedMotion) {
      draw(1, items.length);
      return;
    }

    let top = 0;
    let height = 0;
    let marks: number[] = [];
    let fill = 0;
    let drawnFill = -1;
    const stop = runWhileVisible(list, {
      measure: () => {
        top = list.getBoundingClientRect().top + window.scrollY;
        height = list.offsetHeight;
        marks = items.map((item) => (height > 0 ? (item.offsetTop + NODE_OFFSET) / height : 1));
      },
      update: () => {
        fill = lineFill({ scroll: scrollPosition(engine), viewport: window.innerHeight, top, height });
      },
      render: () => {
        if (Math.abs(fill - drawnFill) < 0.0005) return;
        drawnFill = fill;
        draw(fill, reachedCount(marks, fill));
      },
    });
    return () => {
      stop();
      list.style.removeProperty('--fill');
    };
  }, [engine, facts]);

  return (
    <div ref={ref} className="timeline">
      <div className="timeline-track" aria-hidden="true">
        <span className="timeline-fill" />
        <span className="timeline-pen" />
      </div>
      <ol className="milestones" aria-label="Milestones: experience, education and achievements">
        {facts.map((f, i) => (
          <Milestone key={`${f.period}-${f.title}`} fact={f} index={i} />
        ))}
      </ol>
    </div>
  );
}
