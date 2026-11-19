import { useRef, useState, type InputEvent, type SubmitEvent } from 'react';
import { personalInfo } from '../../data';
import { sendTicket, validateTicket, type Ticket, type TicketErrors, type TicketField } from './ticket';

export type Phase =
  | { kind: 'editing' }
  | { kind: 'sending' }
  | { kind: 'filed'; name: string; email: string }
  | { kind: 'failed'; reason: 'refused' | 'network' };

function readTicket(form: HTMLFormElement): Ticket {
  const data = new FormData(form);
  const text = (key: string) => String(data.get(key) ?? '');
  return { name: text('name'), email: text('email'), message: text('message'), gotcha: text('_gotcha') };
}

const focusField = (form: HTMLFormElement | null, name: string) => form?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus();

/** The job ticket's state: validate, send once at a time, file or fail; edits clear their own mark. */
export function useTicket() {
  const formRef = useRef<HTMLFormElement>(null);
  const inFlight = useRef(false);
  const [phase, setPhase] = useState<Phase>({ kind: 'editing' });
  const [errors, setErrors] = useState<TicketErrors>({});

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlight.current || phase.kind === 'filed') return;
    const form = e.currentTarget;
    const result = validateTicket(readTicket(form));
    if (!result.ok) {
      setErrors(result.errors);
      setPhase({ kind: 'editing' });
      focusField(form, Object.keys(result.errors)[0]);
      return;
    }
    inFlight.current = true;
    setErrors({});
    setPhase({ kind: 'sending' });
    const sent = await sendTicket(personalInfo.formspreeId, result.ticket);
    inFlight.current = false;
    setPhase(sent.ok ? { kind: 'filed', name: result.ticket.name, email: result.ticket.email } : { kind: 'failed', reason: sent.reason });
  };

  /** Editing a field takes its mark away; the rest stay until the next send. */
  const edit = (e: InputEvent<HTMLFormElement>) => {
    const field = (e.target as HTMLInputElement).name as TicketField;
    setErrors((current) =>
      field in current ? (Object.fromEntries(Object.entries(current).filter(([key]) => key !== field)) as TicketErrors) : current,
    );
  };

  const writeAnother = () => {
    formRef.current?.reset();
    setErrors({});
    setPhase({ kind: 'editing' });
    focusField(formRef.current, 'name');
  };

  return { formRef, phase, errors, submit, edit, writeAnother };
}
