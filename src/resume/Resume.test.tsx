import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { education, personalInfo, projects } from '../data';
import Resume from './Resume';

describe('Resume', () => {
  it('names the person and their role, with one h1', () => {
    render(<Resume />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(personalInfo.name);
    expect(screen.getByText(personalInfo.role)).toBeInTheDocument();
  });

  it('has the sections a reader expects, in order', () => {
    render(<Resume />);
    const titles = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(titles).toEqual(['Profile', 'Education', 'Experience', 'Projects', 'Achievements', 'Skills']);
  });

  it('lists every project with readable links, and every school', () => {
    render(<Resume />);
    const section = screen.getByRole('region', { name: 'Projects' });
    for (const project of projects) {
      expect(within(section).getByRole('heading', { name: project.title })).toBeInTheDocument();
      if (project.repo) expect(within(section).getByRole('link', { name: project.repo.replace('https://', '') })).toHaveAttribute('href', project.repo);
    }
    const schools = screen.getByRole('region', { name: 'Education' });
    for (const item of education) expect(within(schools).getByText(item.org)).toBeInTheDocument();
    expect(within(schools).getByText('4.00 CGPA')).toBeInTheDocument();
  });

  it('prints on request and links back to the portfolio', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    render(<Resume />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Print or save as PDF' }));
    expect(print).toHaveBeenCalledOnce();
    expect(screen.getByRole('link', { name: 'Portfolio' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: personalInfo.socials.email })).toHaveAttribute('href', `mailto:${personalInfo.socials.email}`);
    print.mockRestore();
  });
});
