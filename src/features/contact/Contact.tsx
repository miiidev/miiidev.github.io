import ExternalLink from '../../components/ExternalLink';
import SectionHeading from '../../components/SectionHeading';
import { personalInfo } from '../../data';
import { asset } from '../../lib/asset';

const AVATAR_SIZE = 256;
const linkClass = 'inline-flex min-h-11 items-center text-lg font-semibold text-ink underline hover:text-ink-deep';

/** Phase 1: direct links. Phase 7 adds the job-ticket form (Formspree). */
export default function Contact() {
  const { email, github, whatsapp } = personalInfo.socials;
  return (
    <section id="contact" tabIndex={-1} aria-labelledby="contact-heading" className="mx-auto max-w-6xl px-5 pb-32 pt-20 sm:px-8 md:pb-24">
      <SectionHeading section="contact" />
      <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
        <img
          src={asset('assets/profile-avatar.webp')}
          alt=""
          width={AVATAR_SIZE}
          height={AVATAR_SIZE}
          loading="lazy"
          decoding="async"
          className="h-24 w-24 border border-lead object-cover"
        />
        <div>
          <p className="max-w-[48ch] text-lg leading-relaxed">
            A question about a project, or something to build together:
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-8">
            <li>
              <a href={`mailto:${email}`} className={linkClass}>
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
          </ul>
        </div>
      </div>
    </section>
  );
}
