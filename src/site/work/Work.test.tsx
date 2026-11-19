import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { projects } from '../../data';
import { Work } from './Work';

afterEach(() => history.replaceState(null, '', '/'));

describe('Work', () => {
  it('opens a case study from its card and puts it in the address bar', async () => {
    const user = userEvent.setup();
    render(<Work />);
    const p = projects[0];
    await user.click(screen.getByRole('button', { name: p.title }));
    const dialog = screen.getByRole('dialog', { name: p.title });
    expect(dialog).toHaveTextContent(p.caseStudy.problem);
    expect(dialog).toHaveTextContent(p.caseStudy.limits);
    expect(window.location.hash).toBe(`#work/${p.slug}`);
  });

  it('closes from the close button', async () => {
    const user = userEvent.setup();
    render(<Work />);
    await user.click(screen.getByRole('button', { name: projects[1].title }));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens straight from a deep link', () => {
    history.replaceState(null, '', `#work/${projects[2].slug}`);
    render(<Work />);
    expect(screen.getByRole('dialog', { name: projects[2].title })).toBeInTheDocument();
  });

  it('links out only where a project has a demo or repo', async () => {
    const user = userEvent.setup();
    render(<Work />);
    const p = projects.find((x) => x.repo && !x.demo) ?? projects[0];
    await user.click(screen.getByRole('button', { name: p.title }));
    expect(screen.getByRole('link', { name: 'Source on GitHub' })).toHaveAttribute('href', p.repo);
    expect(screen.queryByRole('link', { name: 'Open the live site' }) === null).toBe(!p.demo);
  });
});
