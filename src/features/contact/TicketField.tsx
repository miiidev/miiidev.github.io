import type { CSSProperties } from 'react';
import type { TicketField as Field } from './ticket';

interface TicketFieldProps {
  field: Field;
  label: string;
  /** Shown under the label before anything goes wrong (e.g. a minimum length). */
  hint?: string;
  /** Position in the ticket: fields lock into place one after another. */
  index: number;
  error?: string;
  readOnly: boolean;
  multiline?: boolean;
  type?: 'text' | 'email';
  autoComplete?: string;
  maxLength: number;
}

/** One ruled line of the job ticket: label above, the entry written on the rule, the mark below. */
export default function TicketField({ field, label, hint, index, error, readOnly, multiline, type = 'text', autoComplete, maxLength }: TicketFieldProps) {
  const id = `ticket-${field}`;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  const shared = {
    id,
    name: field,
    required: true,
    readOnly,
    maxLength,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    className: 'ticket-input',
  } as const;

  return (
    <div className="ticket-field" style={{ '--i': index } as CSSProperties}>
      <label htmlFor={id} className="block text-base font-semibold text-lead">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="mt-0.5 text-sm text-lead-soft">
          {hint}
        </p>
      )}
      {multiline ? <textarea {...shared} rows={5} /> : <input {...shared} type={type} autoComplete={autoComplete} />}
      {error && (
        <p id={errorId} className="mt-1 text-sm font-medium text-mark-text">
          {error}
        </p>
      )}
    </div>
  );
}
