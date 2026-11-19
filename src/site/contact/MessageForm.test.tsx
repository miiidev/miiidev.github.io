import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MessageForm } from './MessageForm';

afterEach(() => vi.unstubAllGlobals());

const fill = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText('Your name'), 'Aina');
  await user.type(screen.getByLabelText('Your email'), 'aina@example.com');
  await user.type(screen.getByLabelText('Message'), 'A small React job for our club site.');
};

describe('MessageForm', () => {
  it('marks problems in place and focuses the first', async () => {
    const user = userEvent.setup();
    render(<MessageForm />);
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(screen.getByLabelText('Your name')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Your name')).toHaveFocus();
    expect(screen.getByText('Add your name.')).toBeInTheDocument();
  });

  it('clears a mark when its field is edited', async () => {
    const user = userEvent.setup();
    render(<MessageForm />);
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    await user.type(screen.getByLabelText('Your name'), 'A');
    expect(screen.queryByText('Add your name.')).toBeNull();
  });

  it('thanks the sender once the message is sent, and can start again', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 200 })));
    const user = userEvent.setup();
    render(<MessageForm />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Thanks, Aina. I will reply to aina@example.com.');
    await user.click(screen.getByRole('button', { name: 'Send another' }));
    expect(screen.getByLabelText('Your name')).toHaveValue('');
  });

  it('says plainly when sending fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    const user = userEvent.setup();
    render(<MessageForm />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('check your connection');
  });
});
