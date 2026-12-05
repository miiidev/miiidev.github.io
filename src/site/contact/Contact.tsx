import { useEffect, useRef, useState } from 'react';
import { personalInfo } from '../../data';
import { useReveal } from '../../motion/useReveal';
import { MessageForm } from './MessageForm';

export function Contact() {
  const { email, github, whatsapp } = personalInfo.socials;
  const panel = useReveal<HTMLDivElement>();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard?.writeText(email);
      setCopied(true);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <section id="contact" className="section" aria-labelledby="contact-title" tabIndex={-1}>
      <div className="container">
        <div ref={panel} className="contact-panel">
          <div className="contact-copy">
            <h2 id="contact-title" className="contact-title">
              Get in touch
            </h2>
            <p className="contact-lede">
              Open to internships and collaborations. Have an AI, security, or web project in mind — write here, or reach me directly.
            </p>
            <ul className="contact-channels">
              <li className="channel-row">
                <a className="channel-pill" href={`mailto:${email}`}>
                  <span className="channel-tag">EMAIL</span>
                  <span className="channel-val">{email}</span>
                </a>
                <button
                  type="button"
                  className="copy-pill"
                  onClick={copyEmail}
                  data-copied={copied || undefined}
                  aria-live="polite"
                >
                  {copied ? 'Copied ✓' : 'Copy'}
                </button>
              </li>
              <li>
                <a className="channel-pill" href={github} target="_blank" rel="noreferrer">
                  <span className="channel-tag">GITHUB</span>
                  <span className="channel-val">github.com/{personalInfo.handle} ↗</span>
                </a>
              </li>
              {whatsapp && (
                <li>
                  <a className="channel-pill" href={whatsapp} target="_blank" rel="noreferrer">
                    <span className="channel-tag">WHATSAPP</span>
                    <span className="channel-val">+60 10-424 6750 ↗</span>
                  </a>
                </li>
              )}
              <li>
                <a className="channel-pill" href="resume/">
                  <span className="channel-tag">RÉSUMÉ</span>
                  <span className="channel-val">Printable version (/resume) ↗</span>
                </a>
              </li>
            </ul>
          </div>
          <div className="contact-form">
            <MessageForm />
          </div>
        </div>
      </div>
    </section>
  );
}
