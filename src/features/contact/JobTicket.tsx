import { useState, type CSSProperties } from 'react';
import { useReveal } from '../../press/reveal';
import TicketField from './TicketField';
import TicketOutcome from './TicketOutcome';
import { LIMITS } from './ticket';
import { useTicket } from './useTicket';

const formatDate = (date: Date) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);

/**
 * The contact form as a job ticket on proof paper. Its fields lock into place once as it arrives;
 * Send has a firm press; once sent, the ticket is stamped (vermillion) and filed.
 */
export default function JobTicket() {
  const [revealRef, reveal] = useReveal<HTMLDivElement>();
  const [issued] = useState(() => new Date());
  const { formRef, phase, errors, submit, edit, writeAnother } = useTicket();
  const filed = phase.kind === 'filed';
  const sending = phase.kind === 'sending';
  const locked = filed || sending;

  return (
    <div ref={revealRef} className="ticket" data-state={reveal} data-filed={filed || undefined}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-lead pb-3">
        <h3 className="text-2xl font-extrabold text-lead">Job ticket</h3>
        <time dateTime={issued.toISOString().slice(0, 10)} className="tabular whitespace-nowrap text-sm font-medium text-lead-soft">
          {formatDate(issued)}
        </time>
      </div>
      <form ref={formRef} noValidate onSubmit={submit} onInput={edit} aria-busy={sending || undefined} className="ticket-form mt-6 grid gap-6">
        <TicketField field="name" label="Your name" index={0} error={errors.name} readOnly={locked} autoComplete="name" maxLength={LIMITS.name.max} />
        <TicketField field="email" label="Email for the reply" index={1} type="email" error={errors.email} readOnly={locked} autoComplete="email" maxLength={LIMITS.email.max} />
        <TicketField
          field="message"
          label="The job"
          hint={`What you need, in a few lines (at least ${LIMITS.message.min} characters).`}
          index={2}
          multiline
          error={errors.message}
          readOnly={locked}
          maxLength={LIMITS.message.max}
        />
        {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="ticket-gotcha">Leave this empty</label>
          <input id="ticket-gotcha" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        {!filed && (
          <div className="ticket-field" style={{ '--i': 3 } as CSSProperties}>
            <button type="submit" disabled={sending} className="ticket-send">
              {sending ? 'Sending…' : 'Send the ticket'}
            </button>
          </div>
        )}
        {filed && (
          <span className="ticket-stamp" aria-hidden="true">
            Filed
          </span>
        )}
      </form>
      <TicketOutcome phase={phase} onWriteAnother={writeAnother} />
    </div>
  );
}
