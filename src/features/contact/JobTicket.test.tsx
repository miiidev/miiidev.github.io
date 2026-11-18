import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { personalInfo } from '../../data';
import JobTicket from './JobTicket';

const fill = async (user: ReturnType<typeof userEvent.setup>, { name = 'Aina', email = 'aina@example.com', message = 'A small React job for our club.' } = {}) => {
  if (name) await user.type(screen.getByLabelText('Your name'), name);
  if (email) await user.type(screen.getByLabelText('Email for the reply'), email);
  if (message) await user.type(screen.getByLabelText('The job'), message);
};

const respond = (status: number) => vi.fn(() => Promise.resolve(new Response('{}', { status })));

describe('JobTicket', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('labels every field and marks them required', () => {
    render(<JobTicket />);
    for (const label of ['Your name', 'Email for the reply', 'The job']) {
      expect(screen.getByLabelText(label)).toBeRequired();
    }
    expect(screen.getByRole('button', { name: 'Send the ticket' })).toBeEnabled();
  });

  it('marks the problems, tied to their fields, and focuses the first; nothing is sent', async () => {
    const fetcher = respond(200);
    vi.stubGlobal('fetch', fetcher);
    const user = userEvent.setup();
    render(<JobTicket />);
    await fill(user, { name: '', email: 'nope', message: '' });
    await user.click(screen.getByRole('button', { name: 'Send the ticket' }));
    const name = screen.getByLabelText('Your name');
    expect(name).toHaveFocus();
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('Add your name.');
    expect(screen.getByLabelText('Email for the reply')).toHaveAccessibleDescription(/email address/);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('files the ticket: stamped, thanked by name, fields locked; another can be written', async () => {
    vi.stubGlobal('fetch', respond(200));
    const user = userEvent.setup();
    const { container } = render(<JobTicket />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Send the ticket' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Thanks, Aina. The ticket is filed; the reply goes to aina@example.com.');
    expect(screen.getByRole('button', { name: 'Write another' })).toHaveFocus();
    expect(container.querySelector('.ticket-stamp')).toHaveTextContent('Filed');
    expect(screen.getByLabelText('The job')).toHaveAttribute('readonly');
    expect(screen.queryByRole('button', { name: 'Send the ticket' })).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Write another' }));
    expect(screen.getByLabelText('Your name')).toHaveValue('');
    expect(screen.getByLabelText('Your name')).toHaveFocus();
    expect(container.querySelector('.ticket-stamp')).toBeNull();
  });

  it('keeps what was written when sending fails, and offers the email instead', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('offline'))));
    const user = userEvent.setup();
    render(<JobTicket />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Send the ticket' }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/check your connection/i);
    expect(screen.getByRole('link', { name: personalInfo.socials.email })).toHaveAttribute('href', `mailto:${personalInfo.socials.email}`);
    expect(screen.getByLabelText('The job')).toHaveValue('A small React job for our club.');
    expect(screen.getByRole('button', { name: 'Send the ticket' })).toBeEnabled();
  });

  it('says so when the service refuses the ticket', async () => {
    vi.stubGlobal('fetch', respond(422));
    const user = userEvent.setup();
    render(<JobTicket />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Send the ticket' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('The ticket was not accepted.');
  });

  it('shows the send in progress and ignores a second press', async () => {
    let finish: (r: Response) => void = () => {};
    const fetcher = vi.fn(() => new Promise<Response>((resolve) => (finish = resolve)));
    vi.stubGlobal('fetch', fetcher);
    const user = userEvent.setup();
    render(<JobTicket />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Send the ticket' }));
    const button = screen.getByRole('button', { name: 'Sending…' });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(fetcher).toHaveBeenCalledTimes(1);
    finish(new Response('{}', { status: 200 }));
    expect(await screen.findByText(/The ticket is filed/)).toBeInTheDocument();
  });

  it('clears the mark on a field as soon as it is edited, leaving the others', async () => {
    vi.stubGlobal('fetch', respond(200));
    const user = userEvent.setup();
    render(<JobTicket />);
    await user.click(screen.getByRole('button', { name: 'Send the ticket' }));
    expect(screen.getByLabelText('Your name')).toHaveAttribute('aria-invalid', 'true');
    await user.type(screen.getByLabelText('Your name'), 'A');
    expect(screen.getByLabelText('Your name')).not.toHaveAttribute('aria-invalid');
    expect(screen.getByLabelText('Email for the reply')).toHaveAttribute('aria-invalid', 'true');
  });

  it('tells the minimum length up front, and keeps the hint with any error', async () => {
    const user = userEvent.setup();
    render(<JobTicket />);
    const job = screen.getByLabelText('The job');
    expect(job).toHaveAccessibleDescription(/at least 10 characters/);
    await user.click(screen.getByRole('button', { name: 'Send the ticket' }));
    expect(job).toHaveAccessibleDescription(/at least 10 characters\)\. Say a little more/);
  });

  it('a failure is cleared by a new attempt that goes through', async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new TypeError('offline')).mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetcher);
    const user = userEvent.setup();
    render(<JobTicket />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Send the ticket' }));
    expect(await screen.findByText(/did not go through/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Send the ticket' }));
    expect(await screen.findByText(/The ticket is filed/)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('dates the ticket in a machine-readable way', () => {
    const { container } = render(<JobTicket />);
    expect(container.querySelector('time')).toHaveAttribute('dateTime', expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/));
  });

  it('hides the honeypot from people and assistive tech', () => {
    const { container } = render(<JobTicket />);
    const trap = container.querySelector('[name="_gotcha"]')!;
    expect(trap).toHaveAttribute('tabindex', '-1');
    expect(trap.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
