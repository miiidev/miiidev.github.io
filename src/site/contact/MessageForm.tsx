import type { TicketField } from './ticket';
import { useTicket } from './useTicket';

const FIELDS: { name: TicketField; label: string; type: 'text' | 'email' | 'textarea'; autoComplete: string }[] = [
  { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Your email', type: 'email', autoComplete: 'email' },
  { name: 'message', label: 'Message', type: 'textarea', autoComplete: 'off' },
];

const FAILURE = {
  refused: 'The message service turned it down. Try again, or email me directly.',
  network: 'It did not go through: check your connection and try again, or email me directly.',
};

/** The contact form: validates in place, sends through Formspree, says plainly what happened. */
export function MessageForm() {
  const { formRef, phase, errors, submit, edit, writeAnother } = useTicket();

  if (phase.kind === 'filed') {
    return (
      <div className="message-sent" role="status">
        <p>
          Thanks, {phase.name}. I will reply to {phase.email}.
        </p>
        <button type="button" className="link" onClick={writeAnother}>
          Send another
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} className="message-form" noValidate onSubmit={submit} onInput={edit} aria-label="Send a message">
      {FIELDS.map((f) => {
        const error = errors[f.name];
        const errorId = `${f.name}-error`;
        const common = {
          id: `field-${f.name}`,
          name: f.name,
          autoComplete: f.autoComplete,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': error ? errorId : undefined,
        };
        return (
          <div key={f.name} className="field">
            <label htmlFor={common.id}>{f.label}</label>
            {f.type === 'textarea' ? <textarea {...common} rows={4} /> : <input {...common} type={f.type} />}
            {error && (
              <p id={errorId} className="field-error">
                {error}
              </p>
            )}
          </div>
        );
      })}
      {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
      <input className="honeypot" type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button type="submit" className="btn btn-solid" disabled={phase.kind === 'sending'}>
        {phase.kind === 'sending' ? 'Sending…' : 'Send message'}
      </button>
      {phase.kind === 'failed' && (
        <p className="field-error" role="alert">
          {FAILURE[phase.reason]}
        </p>
      )}
    </form>
  );
}
