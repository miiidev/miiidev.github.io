import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import SetLine from './SetLine';
import { toSorts } from './sorts';

describe('SetLine', () => {
  it('keeps the real text as the accessible name of the element', () => {
    render(<SetLine as="h2" text="Get in touch" />);
    expect(screen.getByRole('heading', { level: 2, name: 'Get in touch' })).toBeInTheDocument();
  });

  it('renders one hidden sort per letter, grouped by word so words never break apart', () => {
    const { container } = render(<SetLine as="h2" text="Get in touch" />);
    const words = container.querySelectorAll('[data-word]');
    expect(words).toHaveLength(3);
    expect(container.querySelectorAll('[data-sort]')).toHaveLength('Getintouch'.length);
    for (const word of words) {
      expect(word.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it('staggers sorts in reading order and gives each a fixed, deterministic tilt', () => {
    const { container } = render(<SetLine as="h2" text="Work" />);
    const sorts = Array.from(container.querySelectorAll<HTMLElement>('[data-sort]'));
    expect(sorts.map((s) => s.style.getPropertyValue('--i'))).toEqual(['0', '1', '2', '3']);
    const tilts = sorts.map((s) => s.style.getPropertyValue('--tilt'));
    const again = Array.from(render(<SetLine as="h2" text="Work" />).container.querySelectorAll<HTMLElement>('[data-sort]'));
    expect(again.map((s) => s.style.getPropertyValue('--tilt'))).toEqual(tilts);
  });

  it('starts static (fully visible) until it knows it is off screen', () => {
    const { container } = render(<SetLine as="h2" text="Work" />);
    expect(container.querySelector('h2')).toHaveAttribute('data-state', 'static');
  });

  it('passes through id and className', () => {
    const { container } = render(<SetLine as="h2" text="Work" id="work-heading" className="text-lead" />);
    const h2 = container.querySelector('h2')!;
    expect(h2.id).toBe('work-heading');
    expect(h2).toHaveClass('text-lead');
  });
});

describe('toSorts', () => {
  it('collapses repeated and surrounding whitespace', () => {
    expect(toSorts('  A   B ')).toEqual([['A'], ['B']]);
    expect(toSorts('   ')).toEqual([]);
  });

  it('keeps combining accents with their letter (one sort per perceived character)', () => {
    const decomposed = 'Cafe\u0301';
    expect(toSorts(decomposed)).toEqual([['C', 'a', 'f', 'e\u0301']]);
  });

  it('treats punctuation as a sort', () => {
    expect(toSorts("Let's")).toEqual([['L', 'e', 't', "'", 's']]);
  });
});
