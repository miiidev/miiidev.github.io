import { useCallback, useEffect, useState } from 'react';

const PREFIX = '#work/';

export const proofHash = (slug: string) => `${PREFIX}${slug}`;

/** The proof a hash names, if it is one of ours (case-insensitive), else null. Malformed hashes are null. */
export function parseProofHash<T extends string>(hash: string, slugs: readonly T[]): T | null {
  if (!hash.toLowerCase().startsWith(PREFIX)) return null;
  let wanted: string;
  try {
    wanted = decodeURIComponent(hash.slice(PREFIX.length)).toLowerCase();
  } catch {
    return null;
  }
  return slugs.find((s) => s.toLowerCase() === wanted) ?? null;
}

interface ProofHistoryState {
  proof?: string;
}

/** Whether the current history entry is one this page pushed for a proof (so Back undoes it). */
const pushedByUs = () => typeof (history.state as ProofHistoryState | null)?.proof === 'string';

/**
 * Opens a case study from outside the Work section (the hero's featured card), pushing the same
 * tagged history entry `open` would, so closing goes Back and the reader stays where they were.
 */
export function openProof(slug: string) {
  history.pushState({ proof: slug } satisfies ProofHistoryState, '', proofHash(slug));
  window.dispatchEvent(new PopStateEvent('popstate', { state: { proof: slug } }));
}

/** Lands on the Work section with focus, as when a deep-linked proof closes (there is no opener). */
function landOnWork() {
  const work = document.getElementById('work');
  work?.scrollIntoView({ block: 'start' });
  work?.focus({ preventScroll: true });
}

/**
 * Which proof (case study) is open, kept in the address bar: opening pushes #work/<slug> (tagged in
 * history.state), Back closes it, a deep link opens it. Closing an entry this page pushed goes back;
 * closing anything else (a deep link, a typed address, Forward) replaces it with #work, so closing
 * never leaves the site or reopens another proof.
 */
export function useProofRoute<T extends string>(slugs: readonly T[]) {
  const [slug, setSlug] = useState<T | null>(() => parseProofHash(window.location.hash, slugs));

  useEffect(() => {
    const sync = () => setSlug(parseProofHash(window.location.hash, slugs));
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, [slugs]);

  const open = useCallback(
    (next: T) => {
      // A second open of the proof already on screen (double click) must not push again.
      if (parseProofHash(window.location.hash, slugs) === next) return;
      history.pushState({ proof: next } satisfies ProofHistoryState, '', proofHash(next));
      setSlug(next);
    },
    [slugs],
  );

  const close = useCallback(() => {
    // Close now, so a view transition sees the change; touch history after the update has run.
    setSlug(null);
    if (pushedByUs()) {
      queueMicrotask(() => history.back());
      return;
    }
    history.replaceState(null, '', '#work');
    // Next frame: after the dialog has closed and restored focus, which would otherwise undo this.
    requestAnimationFrame(landOnWork);
  }, []);

  return { slug, open, close };
}
