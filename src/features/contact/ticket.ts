/** A job ticket: the contact form's content. `gotcha` is a honeypot people never see or fill. */
export interface Ticket {
  name: string;
  email: string;
  message: string;
  gotcha: string;
}

export type TicketField = 'name' | 'email' | 'message';
export type TicketErrors = Partial<Record<TicketField, string>>;

export const LIMITS = Object.freeze({
  name: { max: 100 },
  email: { max: 254 },
  message: { min: 10, max: 5000 },
});

// Deliberately plain: something@something.tld, no spaces. The real check is the reply.
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const FORM_ID = /^[A-Za-z0-9]{4,32}$/;

const SEND_TIMEOUT_MS = 15_000;

const nameError = (name: string): TicketErrors =>
  !name ? { name: 'Add your name.' } : name.length > LIMITS.name.max ? { name: `Keep your name under ${LIMITS.name.max} characters.` } : {};

const emailError = (email: string): TicketErrors =>
  EMAIL.test(email) && email.length <= LIMITS.email.max ? {} : { email: 'Add an email address I can reply to.' };

const messageError = (message: string): TicketErrors =>
  message.length < LIMITS.message.min
    ? { message: `Say a little more: at least ${LIMITS.message.min} characters.` }
    : message.length > LIMITS.message.max
      ? { message: `Keep it under ${LIMITS.message.max} characters.` }
      : {};

/** Spread in form order, so the first key is the first field with a problem. */
const fieldErrors = ({ name, email, message }: Omit<Ticket, 'gotcha'>): TicketErrors => ({
  ...nameError(name),
  ...emailError(email),
  ...messageError(message),
});

export type Validation = { ok: true; ticket: Ticket } | { ok: false; errors: TicketErrors };

/** Trims and checks a ticket; errors are keyed in form order, so the first key is the field to focus. */
export function validateTicket(input: Ticket): Validation {
  const ticket: Ticket = {
    name: input.name.trim(),
    email: input.email.trim(),
    message: input.message.trim(),
    gotcha: input.gotcha,
  };
  const errors = fieldErrors(ticket);
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, ticket };
}

export type SendResult = { ok: true } | { ok: false; reason: 'refused' | 'network' };
type Fetcher = (url: string, init: RequestInit) => Promise<Response>;

/**
 * Files the ticket with Formspree. The honeypot goes along as `_gotcha`: Formspree discards filled
 * ones itself, so a real message caught by an over-eager autofill is never silently dropped here.
 * A send that hangs gives up after a while (reported as a network failure).
 */
export async function sendTicket(formId: string, ticket: Ticket, fetcher: Fetcher = fetch): Promise<SendResult> {
  if (!FORM_ID.test(formId)) return { ok: false, reason: 'refused' };
  try {
    const response = await fetcher(`https://formspree.io/f/${formId}`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: ticket.name, email: ticket.email, message: ticket.message, _gotcha: ticket.gotcha }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    return response.ok ? { ok: true } : { ok: false, reason: 'refused' };
  } catch {
    return { ok: false, reason: 'network' };
  }
}
