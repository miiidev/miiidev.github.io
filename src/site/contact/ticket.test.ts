import { describe, expect, it, vi } from 'vitest';
import { LIMITS, sendTicket, validateTicket, type Ticket } from './ticket';

const good: Ticket = { name: 'Aina', email: 'aina@example.com', message: 'A small React job for our club site.', gotcha: '' };

describe('validateTicket', () => {
  it('accepts a complete ticket and trims it', () => {
    const result = validateTicket({ ...good, name: '  Aina  ', email: ' aina@example.com ' });
    expect(result).toEqual({ ok: true, ticket: { ...good } });
  });

  it('names every missing or malformed field, in form order', () => {
    const result = validateTicket({ name: ' ', email: 'not-an-email', message: 'short', gotcha: '' });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors)).toEqual(['name', 'email', 'message']);
    expect(result.errors.email).toMatch(/email address/i);
    expect(result.errors.message).toMatch(String(LIMITS.message.min));
  });

  it('rejects oversized fields', () => {
    const result = validateTicket({ ...good, message: 'x'.repeat(LIMITS.message.max + 1), name: 'n'.repeat(LIMITS.name.max + 1) });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors)).toEqual(['name', 'message']);
  });

  it('rejects a message that is only spaces, and an over-long email', () => {
    const result = validateTicket({ ...good, message: '              ', email: `${'a'.repeat(250)}@example.com` });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors)).toEqual(['email', 'message']);
  });

  it.each(['a@b', 'a b@c.com', '@c.com', 'a@.com', 'a@c.'])('rejects the email %s', (email) => {
    expect(validateTicket({ ...good, email }).ok).toBe(false);
  });
});

describe('sendTicket', () => {
  const ok = () => Promise.resolve(new Response('{"ok":true}', { status: 200 }));

  it('posts JSON to the form endpoint, with the honeypot under Formspree\'s name', async () => {
    const fetcher = vi.fn(ok);
    await expect(sendTicket('abc123', good, fetcher)).resolves.toEqual({ ok: true });
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://formspree.io/f/abc123');
    expect(init.method).toBe('POST');
    expect(new Headers(init.headers).get('Accept')).toBe('application/json');
    expect(JSON.parse(init.body as string)).toEqual({ name: 'Aina', email: 'aina@example.com', message: good.message, _gotcha: '' });
  });

  it('passes a filled honeypot on for Formspree to discard, so a real message is never silently dropped', async () => {
    const fetcher = vi.fn(ok);
    await sendTicket('abc123', { ...good, gotcha: 'spam' }, fetcher);
    const [, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string)._gotcha).toBe('spam');
  });

  it('gives up on a send that hangs (a timeout signal), reported as a network failure', async () => {
    const fetcher = vi.fn((_url: string, init: RequestInit) => {
      expect(init.signal).toBeInstanceOf(AbortSignal);
      return Promise.reject(new DOMException('timed out', 'TimeoutError'));
    });
    await expect(sendTicket('abc123', good, fetcher)).resolves.toEqual({ ok: false, reason: 'network' });
  });

  it('reports a refusal without leaking the server\'s wording', async () => {
    const fetcher = () => Promise.resolve(new Response('{"errors":[{"message":"internal detail"}]}', { status: 422 }));
    const result = await sendTicket('abc123', good, fetcher);
    expect(result).toEqual({ ok: false, reason: 'refused' });
  });

  it('reports a network failure', async () => {
    const result = await sendTicket('abc123', good, () => Promise.reject(new TypeError('offline')));
    expect(result).toEqual({ ok: false, reason: 'network' });
  });

  it('refuses a malformed form id rather than posting to an odd URL', async () => {
    const fetcher = vi.fn(ok);
    await expect(sendTicket('../evil', good, fetcher)).resolves.toEqual({ ok: false, reason: 'refused' });
    expect(fetcher).not.toHaveBeenCalled();
  });
});
