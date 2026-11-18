import { describe, expect, it, vi } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import App from './App';
import { achievements, education, experience, personalInfo, projects } from './data';
import { navSections, sections } from './lib/sections';
import { asset } from './lib/asset';

describe('App (phase 1: content complete before motion)', () => {
  it('renders every section in page order', () => {
    const { container } = render(<App />);
    const ids: string[] = sections.map((s) => s.id);
    const rendered = Array.from(container.querySelectorAll('[id]'))
      .map((el) => el.id)
      .filter((id) => ids.includes(id));
    expect(rendered).toEqual(ids);
  });

  it('has one h1 (the name) and an h2 per later section', () => {
    render(<App />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: personalInfo.name })).toBeInTheDocument();
    for (const s of sections.slice(1)) {
      expect(screen.getByRole('heading', { level: 2, name: s.title })).toBeInTheDocument();
    }
  });

  it('offers a skip link to the main content', () => {
    render(<App />);
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
    expect(document.getElementById('main')?.tagName).toBe('MAIN');
  });

  it('links both navs to every non-hero section, in order', () => {
    render(<App />);
    const navs = screen.getAllByRole('navigation', { name: 'Primary' });
    expect(navs).toHaveLength(2);
    for (const nav of navs) {
      const hrefs = within(nav)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href'))
        .filter((h) => h !== '#hero');
      expect(hrefs).toEqual(navSections.map((s) => `#${s.id}`));
    }
  });

  it('hero shows role, bio, status, and the two actions', () => {
    render(<App />);
    const hero = document.getElementById('hero')!;
    expect(within(hero).getByText(personalInfo.role)).toBeInTheDocument();
    expect(within(hero).getByText(personalInfo.bio)).toBeInTheDocument();
    expect(within(hero).getByText(personalInfo.status)).toBeInTheDocument();
    expect(within(hero).getByRole('link', { name: 'See the work' })).toHaveAttribute('href', '#work');
    expect(within(hero).getByRole('link', { name: 'Get in touch' })).toHaveAttribute('href', '#contact');
  });

  it('work lists every project with its screenshot and links', () => {
    render(<App />);
    const work = document.getElementById('work')!;
    for (const p of projects) {
      const heading = within(work).getByRole('heading', { level: 3, name: p.title });
      const article = heading.closest('article')!;
      expect(within(article).getByText(p.description)).toBeInTheDocument();
      expect(within(article).getByRole('img', { name: `${p.title} screenshot` })).toHaveAttribute('src', asset(p.image!));
      if (p.repo) {
        const name = `Source code for ${p.title}, opens in a new tab`;
        expect(within(article).getByRole('link', { name })).toHaveAttribute('href', p.repo);
      }
      if (p.demo) {
        const name = `Live site for ${p.title}, opens in a new tab`;
        expect(within(article).getByRole('link', { name })).toHaveAttribute('href', p.demo);
      }
    }
  });

  it('story lists education, experience, and achievements', () => {
    render(<App />);
    const story = document.getElementById('story')!;
    for (const item of [...education, ...experience, ...achievements]) {
      expect(within(story).getByText(item.title)).toBeInTheDocument();
    }
  });

  it('toolkit lists every skill under its domain', () => {
    render(<App />);
    const toolkit = document.getElementById('toolkit')!;
    for (const group of personalInfo.skills) {
      const domain = within(toolkit).getByRole('heading', { level: 3, name: group.domain });
      const list = domain.parentElement!.querySelector('ul')!;
      expect(within(list).getAllByRole('listitem').map((li) => li.textContent)).toEqual(group.items.map((s) => s.name));
    }
  });

  it('contact offers email, GitHub, and WhatsApp', () => {
    render(<App />);
    const contact = document.getElementById('contact')!;
    expect(within(contact).getByRole('link', { name: personalInfo.socials.email })).toHaveAttribute(
      'href',
      `mailto:${personalInfo.socials.email}`,
    );
    expect(within(contact).getByRole('link', { name: 'GitHub, opens in a new tab' })).toHaveAttribute(
      'href',
      personalInfo.socials.github,
    );
    expect(within(contact).getByRole('link', { name: 'WhatsApp, opens in a new tab' })).toHaveAttribute(
      'href',
      personalInfo.socials.whatsapp,
    );
  });

  it('opens external links in a new tab safely, and says so', () => {
    render(<App />);
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="http"]'));
    expect(links.length).toBeGreaterThan(0);
    for (const a of links) {
      expect(a).toHaveAttribute('target', '_blank');
      expect(a.getAttribute('rel')).toContain('noreferrer');
      expect(a).toHaveTextContent(', opens in a new tab');
    }
  });

  it('marks the section being read as current in both navs', () => {
    const observers: IntersectionObserverCallback[] = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: IntersectionObserverCallback) {
          observers.push(cb);
        }
        observe() {}
        disconnect() {}
      },
    );
    render(<App />);
    act(() => {
      observers.forEach((cb) =>
        cb([{ target: document.getElementById('story')!, isIntersecting: true } as unknown as IntersectionObserverEntry], {} as IntersectionObserver),
      );
    });
    for (const nav of screen.getAllByRole('navigation', { name: 'Primary' })) {
      expect(within(nav).getByRole('link', { name: 'Story' })).toHaveAttribute('aria-current', 'location');
      expect(within(nav).getByRole('link', { name: 'Work' })).not.toHaveAttribute('aria-current');
    }
    vi.unstubAllGlobals();
  });
});
