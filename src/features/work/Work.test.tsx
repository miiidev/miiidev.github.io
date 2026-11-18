import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import Work from './Work';
import { projects } from '../../data';

const dialog = () => document.querySelector('dialog')!;

describe('Work', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    history.replaceState(null, '', '/');
  });

  it('sets one forme per project with its name, year, state, key fact and summary', () => {
    render(<Work />);
    for (const p of projects) {
      const heading = screen.getByRole('heading', { level: 3, name: p.title });
      const forme = heading.closest('article')!;
      expect(within(forme).getByText(p.description)).toBeInTheDocument();
      expect(within(forme).getByText(p.keyFact)).toBeInTheDocument();
      expect(within(forme).getByText(new RegExp(`${p.year}.*${p.state}`))).toBeInTheDocument();
      expect(within(forme).getByRole('img', { name: `${p.title} screenshot` })).toBeInTheDocument();
    }
  });

  it('opens a project proof (case study) as a modal dialog at its own address', () => {
    render(<Work />);
    const p = projects[1];
    fireEvent.click(screen.getByRole('button', { name: `Read the proof: ${p.title}` }));
    expect(dialog()).toHaveAttribute('open');
    expect(location.hash).toBe(`#work/${p.slug}`);
    const proof = within(dialog());
    expect(proof.getByRole('heading', { level: 2, name: p.title })).toBeInTheDocument();
    for (const section of ['Problem', 'Approach', 'Result', 'Limits']) {
      expect(proof.getByRole('heading', { level: 3, name: section })).toBeInTheDocument();
    }
    expect(proof.getByText(p.caseStudy.limits)).toBeInTheDocument();
    expect(proof.getByRole('link', { name: 'Source code, opens in a new tab' })).toHaveAttribute('href', p.repo);
  });

  it('leaves out the role section until a role is confirmed', () => {
    render(<Work />);
    fireEvent.click(screen.getByRole('button', { name: `Read the proof: ${projects[0].title}` }));
    expect(within(dialog()).queryByRole('heading', { name: 'Role' })).toBeNull();
  });

  it('closes with its close button', () => {
    vi.spyOn(history, 'back').mockImplementation(() => {});
    render(<Work />);
    fireEvent.click(screen.getByRole('button', { name: `Read the proof: ${projects[0].title}` }));
    fireEvent.click(within(dialog()).getByRole('button', { name: 'Close the proof' }));
    expect(dialog()).not.toHaveAttribute('open');
  });

  it('closes with Escape (the dialog cancel event) through the same route', () => {
    vi.spyOn(history, 'back').mockImplementation(() => {});
    render(<Work />);
    fireEvent.click(screen.getByRole('button', { name: `Read the proof: ${projects[2].title}` }));
    act(() => {
      dialog().dispatchEvent(new Event('cancel', { cancelable: true }));
    });
    expect(dialog()).not.toHaveAttribute('open');
  });

  it('opens straight to a proof from a deep link', () => {
    history.replaceState(null, '', '/#work/lawcator');
    render(<Work />);
    expect(dialog()).toHaveAttribute('open');
    expect(within(dialog()).getByRole('heading', { level: 2, name: 'LAWCATOR' })).toBeInTheDocument();
  });

  it('locks page scrolling while a proof is open', () => {
    vi.spyOn(history, 'back').mockImplementation(() => {});
    const events: boolean[] = [];
    const listener = (e: Event) => events.push((e as CustomEvent<boolean>).detail);
    window.addEventListener('press:scroll-lock', listener);
    render(<Work />);
    fireEvent.click(screen.getByRole('button', { name: `Read the proof: ${projects[0].title}` }));
    fireEvent.click(within(dialog()).getByRole('button', { name: 'Close the proof' }));
    window.removeEventListener('press:scroll-lock', listener);
    expect(events).toContain(true);
    expect(events[events.length - 1]).toBe(false);
  });
});
