import { motion } from 'framer-motion';
import { personalInfo } from '../data';
import { fadeUpConfig } from '../utils/animations';
import SectionHeading from './SectionHeading';

const socials = [
  { label: 'GitHub', href: personalInfo.socials.github },
  { label: 'WhatsApp', href: personalInfo.socials.whatsapp ?? '#' },
  { label: 'Email', href: `mailto:${personalInfo.socials.email}` },
];

export default function AboutSection() {
  return (
    <motion.section
      id="about"
      {...fadeUpConfig}
      className="py-12"
    >
      <SectionHeading>About</SectionHeading>
      <div className="max-w-3xl border-l-[1.5px] border-edge pl-5 sm:pl-6">
        <div className="font-mono text-xs text-dim flex flex-wrap gap-2 mb-4">
          <span>{personalInfo.role}</span>
          <span aria-hidden="true">·</span>
          <span>{personalInfo.location}</span>
          <span aria-hidden="true">·</span>
          <a href={personalInfo.socials.github} target="_blank" rel="noreferrer" className="hover:text-accent transition-colors">
            github.com/miiidev
          </a>
        </div>
        <p className="text-base sm:text-lg text-copy leading-relaxed mb-4">
          I&apos;m a {personalInfo.role} based in {personalInfo.location}. I build with machine learning, computer vision, and real-time systems, and I care about the boring parts too: security, readable code, and apps that stay fast.
        </p>
        <p className="text-base text-muted leading-relaxed mb-6">
          I currently tutor Java to beginners. Teaching forces me to keep my fundamentals sharp and to explain complex ideas clearly, which carries into how I build and document software.
        </p>
        <div className="flex flex-wrap gap-2">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target={social.href.startsWith('mailto:') ? undefined : '_blank'}
              rel={social.href.startsWith('mailto:') ? undefined : 'noreferrer'}
              className="inline-flex items-center min-h-11 px-4 rounded-sm bg-accent/10 text-accent text-xs font-bold font-mono transition-colors hover:bg-accent hover:text-canvas"
            >
              {social.label} →
            </a>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
