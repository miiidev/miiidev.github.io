import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import Story from './Story';
import { achievements, education, experience } from '../../data';

describe('Story (the galley)', () => {
  it('stacks every entry as a set line in its group, in order', () => {
    render(<Story />);
    const groups = [
      ['Education', education.map((e) => e.title)],
      ['Experience', experience.map((e) => e.title)],
      ['Recognition', achievements.map((a) => a.title)],
    ] as const;
    for (const [heading, titles] of groups) {
      const group = screen.getByRole('heading', { level: 3, name: heading }).closest('[data-galley-group]')!;
      const lines = within(group as HTMLElement).getAllByRole('listitem');
      expect(lines.map((li) => li.getAttribute('data-slug'))).toEqual([...titles]);
    }
  });

  it('frames the lines in a decorative galley (rail and its ink), hidden from assistive tech', () => {
    const { container } = render(<Story />);
    const rail = container.querySelector('[data-galley-rail]');
    expect(rail).not.toBeNull();
    expect(rail).toHaveAttribute('aria-hidden', 'true');
    expect(rail!.querySelector('[data-galley-ink]')).not.toBeNull();
  });

  it('gives each line its date, title, place and note, without stray bullet marks', () => {
    render(<Story />);
    const foundation = screen.getByText('Foundation in Computer Science').closest('li')!;
    expect(within(foundation).getByText('Jul 2025 - Jun 2026')).toBeInTheDocument();
    expect(within(foundation).getByText('Centre for Foundation Studies, IIUM')).toBeInTheDocument();
    expect(within(foundation).getByText('4.00 CGPA')).toBeInTheDocument();
    expect(foundation.textContent).not.toContain('•');
  });

  it('marks dates as tabular so lines align', () => {
    render(<Story />);
    expect(screen.getByText('2020 - 2024')).toHaveClass('tabular');
  });
});
