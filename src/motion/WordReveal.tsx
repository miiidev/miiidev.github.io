import { useEffect, useRef } from 'react';
import { TextRevealSolver } from '@scrollcraft/core';
import { readEnvironment } from './environment';
import { scrollPosition, useEngine } from './engine';
import { runWhileVisible } from './ticking';
import { splitWords } from './words';

interface WordRevealProps {
  text: string;
  className?: string;
}

/**
 * A paragraph whose words light up one after another as it rises through the viewport
 * (ScrollCraft's text reveal). Read out once as plain text; reduced motion shows it fully lit.
 */
export function WordReveal({ text, className = '' }: WordRevealProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const engine = useEngine();
  const words = splitWords(text);

  useEffect(() => {
    const node = ref.current;
    if (!node || readEnvironment().reducedMotion) return;
    const spans = Array.from(node.querySelectorAll<HTMLElement>('.word'));
    const solver = new TextRevealSolver(node, spans, { range: [0, 0.85] });
    const stop = runWhileVisible(node, {
      measure: () => solver.measure(),
      update: () => solver.update(scrollPosition(engine), window.innerHeight),
      render: () => solver.render(),
    });
    return () => {
      stop();
      solver.destroy();
    };
  }, [engine, text]);

  return (
    <p ref={ref} className={`word-reveal ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={`${i}-${w}`} className="word">
            {w}{' '}
          </span>
        ))}
      </span>
    </p>
  );
}
