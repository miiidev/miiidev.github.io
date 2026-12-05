import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';
import { achievements, education, experience, personalInfo, projects } from './data';

describe('App', () => {
  it('names the page after Ahmad', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName(personalInfo.name);
  });

  it('has every section, each with an anchor for the nav', () => {
    render(<App />);
    for (const id of ['top', 'about', 'work', 'toolkit', 'contact']) {
      expect(document.getElementById(id), `#${id}`).not.toBeNull();
    }
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    expect(within(nav).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['#about', '#work', '#toolkit', '#contact', 'resume/']);
  });

  it('labels every section with its own heading', () => {
    render(<App />);
    for (const [id, name] of [
      ['work', 'Selected work'],
      ['about', 'Software that sees, learns and holds up'],
      ['toolkit', 'What I build with'],
      ['contact', 'Get in touch'],
    ]) {
      expect(document.getElementById(id)).toHaveAccessibleName(name);
    }
  });

  it('lists every project as a card with an open button', () => {
    render(<App />);
    for (const p of projects) expect(screen.getByRole('button', { name: p.title })).toBeInTheDocument();
  });

  it('reads the skills band out once, not once per repeated copy', () => {
    render(<App />);
    const band = screen.getByRole('region', { name: 'Skills' });
    const runs = band.querySelectorAll('.marquee-run');
    expect(runs.length).toBeGreaterThan(1);
    expect([...runs].filter((r) => !r.hasAttribute('aria-hidden'))).toHaveLength(1);
  });

  it('gives the bio as plain text, with the per-word copy hidden', () => {
    render(<App />);
    const about = document.getElementById('about');
    expect(about).toHaveTextContent(personalInfo.bio);
    expect(about?.querySelector('.word')?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('separates experience & achievements from the education timeline', () => {
    render(<App />);
    const expList = screen.getByRole('list', { name: 'Experience and achievements' });
    expect(within(expList).getAllByRole('listitem', { hidden: false }).filter((li) => li.classList.contains('exp-card'))).toHaveLength(
      experience.length + achievements.length,
    );
    const eduList = screen.getByRole('list', { name: /Milestones: education/ });
    expect(within(eduList).getAllByRole('listitem')).toHaveLength(education.length);
  });

  it('links the hero to the featured case study', () => {
    render(<App />);
    const hero = document.getElementById('top') as HTMLElement;
    const featured = within(hero).getByRole('link', { name: /Featured/ });
    expect(featured.getAttribute('href')).toMatch(/^#work\//);
  });
});
