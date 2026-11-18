import ExternalLink from '../../components/ExternalLink';
import SectionHeading from '../../components/SectionHeading';
import { personalInfo } from '../../data';
import { asset } from '../../lib/asset';
import JobTicket from './JobTicket';

const AVATAR_SIZE = 256;
const linkClass = 'inline-flex min-h-11 items-center text-lg font-semibold text-ink underline hover:text-ink-deep';

/** Contact: a job ticket to fill in (Formspree), beside the direct lines and the résumé. */
export default function Contact() {
  const { email, github, whatsapp } = personalInfo.socials;
  return (
    <section id="contact" tabIndex={-1} aria-labelledby="contact-heading" className="mx-auto max-w-6xl px-5 pb-32 pt-20 sm:px-8 md:pb-24">
      <SectionHeading section="contact" />
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
        <div>
          <img
            src={asset('assets/profile-avatar.webp')}
            alt=""
            width={AVATAR_SIZE}
            height={AVATAR_SIZE}
            loading="lazy"
            decoding="async"
            className="h-24 w-24 border border-lead object-cover"
          />
          <p className="mt-6 max-w-[48ch] text-lg leading-relaxed">
            A question about a project, or something to build together: fill in the ticket, or write directly.
          </p>
          <ul className="mt-4 grid gap-x-8 sm:flex sm:flex-wrap lg:grid">
            <li>
              <a href={`mailto:${email}`} className={`${linkClass} break-all`}>
                {email}
              </a>
            </li>
            <li>
              <ExternalLink href={github} className={linkClass}>
                GitHub
              </ExternalLink>
            </li>
            {whatsapp && (
              <li>
                <ExternalLink href={whatsapp} className={linkClass}>
                  WhatsApp
                </ExternalLink>
              </li>
            )}
            <li>
              <a href={asset('resume/')} className={linkClass}>
                Résumé
              </a>
            </li>
          </ul>
        </div>
        <JobTicket />
      </div>
    </section>
  );
}
