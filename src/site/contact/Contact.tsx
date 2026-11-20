import { personalInfo } from '../../data';
import { useReveal } from '../../motion/useReveal';
import { MessageForm } from './MessageForm';

export function Contact() {
  const { email, github, whatsapp } = personalInfo.socials;
  const panel = useReveal<HTMLDivElement>();

  return (
    <section id="contact" className="section" aria-labelledby="contact-title" tabIndex={-1}>
      <div className="container">
        <div ref={panel} className="contact-panel">
          <div className="contact-copy">
            <p className="eyebrow">Contact</p>
            <h2 id="contact-title" className="contact-title">
              Get in touch
            </h2>
            <p className="contact-lede">Open to internships and collaborations. Write here, or reach me directly.</p>
            <a className="contact-email" href={`mailto:${email}`}>
              {email}
            </a>
            <ul className="contact-links">
              <li>
                <a href={github} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </li>
              {whatsapp && (
                <li>
                  <a href={whatsapp} target="_blank" rel="noreferrer">
                    WhatsApp
                  </a>
                </li>
              )}
              <li>
                <a href="resume/">Résumé</a>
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
