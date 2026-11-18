import { useEffect, useRef } from 'react';
import { personalInfo } from '../../data';
import type { Phase } from './useTicket';

const linkClass = 'font-semibold text-ink underline hover:text-ink-deep';

const FAILURE = {
  network: 'The ticket did not go through. Check your connection and send it again,',
  refused: 'The ticket was not accepted. Send it again,',
} as const;

/**
 * What happened to the ticket. Both live regions are always present (filled later), so screen
 * readers announce them reliably; once filed, focus moves to "Write another" (Send is gone).
 */
export default function TicketOutcome({ phase, onWriteAnother }: { phase: Phase; onWriteAnother: () => void }) {
  const another = useRef<HTMLButtonElement>(null);
  const filed = phase.kind === 'filed';
  const { email } = personalInfo.socials;

  useEffect(() => {
    if (filed) another.current?.focus();
  }, [filed]);

  return (
    <>
      <div role="status" className="mt-4 text-base">
        {phase.kind === 'sending' && <p className="sr-only">Sending the ticket…</p>}
        {filed && <p>{`Thanks, ${phase.name}. The ticket is filed; the reply goes to ${phase.email}.`}</p>}
      </div>
      {filed && (
        <button ref={another} type="button" onClick={onWriteAnother} className={`${linkClass} mt-1 min-h-11`}>
          Write another
        </button>
      )}
      <div role="alert" className="text-base font-medium text-mark-text">
        {phase.kind === 'failed' && (
          <p>
            {FAILURE[phase.reason]} or write to{' '}
            <a href={`mailto:${email}`} className={linkClass}>
              {email}
            </a>
            .
          </p>
        )}
      </div>
    </>
  );
}
