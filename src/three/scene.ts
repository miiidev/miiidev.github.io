import { useEffect, useState, type RefObject } from 'react';
import { PMREMGenerator, type Scene, type WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const FONT_TIMEOUT_MS = 3000;

/** True once `font` has loaded, or after a few seconds (then whatever font is there is used). */
export function useFontReady(font: string): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    let timer = 0;
    const done = () => alive && setReady(true);
    const timeout = new Promise((resolve) => {
      timer = window.setTimeout(resolve, FONT_TIMEOUT_MS);
    });
    const loaded = document.fonts?.load(font) ?? Promise.resolve();
    Promise.race([loaded, timeout]).then(done, done);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [font]);
  return ready;
}

/** Whether the element is on screen now, and whether it has ever been (scenes start on first sight). */
export function useOnScreen(ref: RefObject<HTMLElement | null>): { now: boolean; ever: boolean } {
  const [state, setState] = useState({ now: false, ever: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      const now = entry?.isIntersecting ?? false;
      setState((s) => ({ now, ever: s.ever || now }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return state;
}

/** A procedural studio environment for metal reflections: nothing downloaded; temporaries freed. */
export function bakeRoomEnvironment(gl: WebGLRenderer, scene: Scene): void {
  const pmrem = new PMREMGenerator(gl);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
}
